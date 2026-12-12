import {
  collection,
  collectionGroup,
  doc,
  getAggregateFromServer,
  getDoc,
  getDocs,
  getFirestore,
  query,
  sum,
  where,
  type Firestore,
  type Query,
} from "firebase/firestore";
import { getFirebaseApp } from "../lib/firebase/client";
import {
  dayKeysBetween,
  isDayKey,
  shiftDayKey,
  utcDayKey,
  weekStartDayKey,
} from "../lib/function-stats";
import {
  AUTH_PROVIDERS,
  NEW_USERS_SERIES,
  PREMIUM_SOURCES,
  deriveUserTotals,
  mapPremiumSummary,
  summarizeUserCreatedLessons,
  type LessonTotals,
  type PremiumSummary,
  type UserStatsSnapshot,
  type UserTotals,
} from "../lib/user-stats";
import {
  breakdownRows,
  buildDailyCountChart,
  utcDayStart,
  type ChartDay,
} from "../lib/stats";
import {
  attachChartTooltip,
  renderChartTooltip,
  renderUsageChart,
} from "./admin-chart";
import {
  countOf,
  countPerDay,
  errorCode,
  labelled,
  loadFailureMessage,
  renderMessageText,
  renderBreakdownRows,
  timestampToDate,
} from "./admin-stats";

const NUMBER_FORMAT = new Intl.NumberFormat("pl-PL");
const AVERAGE_FORMAT = new Intl.NumberFormat("pl-PL", {
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
});
const PERCENT_FORMAT = new Intl.NumberFormat("pl-PL", {
  style: "percent",
  maximumFractionDigits: 1,
});
const UTC_DATE_TIME = new Intl.DateTimeFormat("pl-PL", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});
const MAX_RANGE_DAYS = 180;

export function renderUserTotals(
  container: HTMLElement,
  totals: UserTotals,
): void {
  const values: Record<string, string> = {
    users: NUMBER_FORMAT.format(totals.users),
    premium: NUMBER_FORMAT.format(totals.premium),
    "premium-share":
      totals.premiumShare === null
        ? "—"
        : `${PERCENT_FORMAT.format(totals.premiumShare)} of users`,
    lessons: NUMBER_FORMAT.format(totals.lessons),
    flashcards: NUMBER_FORMAT.format(totals.flashcards),
    "lessons-per-user": AVERAGE_FORMAT.format(totals.lessonsPerUser),
    "flashcards-per-user": AVERAGE_FORMAT.format(totals.flashcardsPerUser),
    "flashcards-per-lesson": AVERAGE_FORMAT.format(totals.flashcardsPerLesson),
  };
  container
    .querySelectorAll<HTMLElement>("[data-user-total]")
    .forEach((node) => {
      node.textContent = values[node.dataset.userTotal || ""] || "—";
    });
}

/** Count and flashcard sum as separate queries: combining them, or a sum
 * with a filter, needs extra indexes. A missing index surfaces as
 * failed-precondition, which the caller turns into a full scan. */
async function lessonTotals(
  source: Query,
  label: string,
): Promise<LessonTotals> {
  const [lessons, flashcards] = await Promise.all([
    countOf(source, `count of ${label}`),
    labelled(
      `sum of flashcardCount over ${label}`,
      getAggregateFromServer(source, { total: sum("flashcardCount") }),
    ),
  ]);
  return { lessons, flashcards: Number(flashcards.data().total) || 0 };
}

interface LoadedSnapshot {
  snapshot: UserStatsSnapshot;
  /** Lessons were counted by reading every lesson (index missing). */
  lessonsFromScan: boolean;
  /** When countActivePremium counted; null when it has not run yet. */
  premiumCountedAt: Date | null;
  premiumRewardBanked: number;
  countedAt: Date;
}

/** Active premium is counted by the countActivePremium Cloud Function: the
 * entitlement (users/{uid}/private/monetization) is not readable here, and
 * "active" depends on its expiry time, not on a stored flag. */
async function fetchPremium(db: Firestore): Promise<PremiumSummary> {
  const summary = await labelled(
    "statistics/premium",
    getDoc(doc(db, "statistics", "premium")),
  );
  const data = summary.data();
  return mapPremiumSummary(data, timestampToDate(data?.countedAt));
}

async function fetchSnapshot(db: Firestore): Promise<LoadedSnapshot> {
  const users = collection(db, "users");
  const providers = Object.keys(AUTH_PROVIDERS);
  const [usersCount, premium, providerCounts] = await Promise.all([
    countOf(users, "count of users"),
    fetchPremium(db),
    Promise.all(
      providers.map((provider) =>
        countOf(
          query(users, where("authProvider", "==", provider)),
          `count of users where authProvider == ${provider}`,
        ),
      ),
    ),
  ]);

  const lessons = collectionGroup(db, "lessons");
  let allLessons: LessonTotals;
  let commonLessons: LessonTotals;
  let lessonsFromScan = false;
  try {
    [allLessons, commonLessons] = await Promise.all([
      lessonTotals(lessons, "all lessons"),
      lessonTotals(
        query(lessons, where("createdFromCommonCollection", "==", true)),
        "lessons from ready-made collections",
      ),
    ]);
  } catch (error) {
    // Aggregating a collection group needs collection-group indexes (see
    // firebase-rules/admin-user-stats.indexes.patch and
    // admin-lesson-flashcard-sum.indexes.patch). Until they exist, fall back
    // to reading every lesson.
    if (errorCode(error) !== "failed-precondition") throw error;
    console.warn("[admin] Counting lessons by reading every lesson", error);
    const snapshot = await labelled("all lessons", getDocs(lessons));
    const documents = snapshot.docs.map((item) => item.data());
    const userCreated = summarizeUserCreatedLessons(documents);
    allLessons = userCreated;
    commonLessons = { lessons: 0, flashcards: 0 };
    lessonsFromScan = true;
  }

  return {
    snapshot: {
      users: usersCount,
      premium: premium.premium,
      premiumBySource: premium.premiumBySource,
      authProviders: Object.fromEntries(
        providers.map((provider, index) => [provider, providerCounts[index]]),
      ),
      allLessons,
      commonLessons,
    },
    lessonsFromScan,
    premiumCountedAt: premium.countedAt,
    premiumRewardBanked: premium.rewardBanked,
    countedAt: new Date(),
  };
}

async function fetchNewUsers(
  db: Firestore,
  dayKeys: string[],
): Promise<number[]> {
  const users = collection(db, "users");
  return countPerDay(
    dayKeys,
    (dayKey) =>
      query(
        users,
        where("createdAt", ">=", utcDayStart(dayKey)),
        where("createdAt", "<", utcDayStart(shiftDayKey(dayKey, 1))),
      ),
    "count of new users",
  );
}

export interface UserStatsView {
  load(force?: boolean): Promise<void>;
  reset(): void;
}

export function createUserStatsView(
  section: HTMLElement,
  isSignedIn: () => boolean,
): UserStatsView {
  const find = <T extends HTMLElement>(selector: string) =>
    section.querySelector<T>(selector)!;
  const form = find<HTMLFormElement>("#us-controls");
  const fromInput = find<HTMLInputElement>("#us-from");
  const toInput = find<HTMLInputElement>("#us-to");
  const refresh = find<HTMLButtonElement>("#us-refresh-button");
  const message = find<HTMLElement>("#us-message");
  const content = find<HTMLElement>("#us-content");
  const freshness = find<HTMLElement>("#us-freshness");
  const scanNote = find<HTMLElement>("#us-scan-note");
  const totals = find<HTMLElement>("#us-totals");
  const chart = find<HTMLElement>("#us-chart");
  const chartSummary = find<HTMLElement>("#us-chart-summary");
  const tooltip = find<HTMLElement>("#us-tooltip");
  const providerRows = find<HTMLElement>("#us-provider-rows");
  const premiumRows = find<HTMLElement>("#us-premium-rows");
  const premiumNote = find<HTMLElement>("#us-premium-note");

  let snapshot: LoadedSnapshot | null = null;
  const ranges = new Map<string, number[]>();
  let chartDays: ChartDay[] = [];
  let shown: { dayKeys: string[]; newUsers: number[] } | null = null;
  let loading = false;

  const today = () => utcDayKey(new Date());
  fromInput.max = today();
  toInput.max = today();
  toInput.value = today();
  // Default: the current UTC week, Monday through today.
  fromInput.value = weekStartDayKey(today());

  const showMessage = (text: string, kind = "") => {
    message.hidden = false;
    renderMessageText(message, text);
    message.dataset.kind = kind;
  };

  const renderChart = () => {
    if (!shown) return;
    const { dayKeys, newUsers } = shown;
    chartDays = buildDailyCountChart(
      dayKeys,
      newUsers,
      today(),
      NEW_USERS_SERIES,
    );
    renderUsageChart(chart, chartDays, [NEW_USERS_SERIES], (value) =>
      NUMBER_FORMAT.format(value),
    );
    const total = newUsers.reduce((sumOfDays, value) => sumOfDays + value, 0);
    chartSummary.textContent = `${NUMBER_FORMAT.format(total)} in range · ${AVERAGE_FORMAT.format(total / Math.max(dayKeys.length, 1))} per day`;
  };

  const render = (dayKeys: string[], newUsers: number[]) => {
    if (!snapshot) return;
    const derived = deriveUserTotals(snapshot.snapshot);
    renderUserTotals(totals, derived);
    renderBreakdownRows(
      providerRows,
      breakdownRows(
        snapshot.snapshot.authProviders,
        AUTH_PROVIDERS,
        derived.users,
      ),
    );
    renderBreakdownRows(
      premiumRows,
      breakdownRows(
        snapshot.snapshot.premiumBySource,
        PREMIUM_SOURCES,
        derived.premium,
      ),
    );
    shown = { dayKeys, newUsers };
    renderChart();
    freshness.hidden = false;
    freshness.textContent = `Totals counted ${UTC_DATE_TIME.format(snapshot.countedAt)} UTC. Daily chart ${dayKeys[0]} – ${dayKeys.at(-1)} (UTC).`;
    premiumNote.textContent = snapshot.premiumCountedAt
      ? `Counted every 30 minutes from trial, badge reward and subscription expiry dates; last count ${UTC_DATE_TIME.format(snapshot.premiumCountedAt)} UTC.` +
        (snapshot.premiumRewardBanked > 0
          ? ` ${NUMBER_FORMAT.format(snapshot.premiumRewardBanked)} paying ${snapshot.premiumRewardBanked === 1 ? "user has" : "users have"} badge days waiting for the subscription to end.`
          : "")
      : "Not counted yet: the countActivePremium Cloud Function has not written statistics/premium.";
    scanNote.hidden = !snapshot.lessonsFromScan;
    message.hidden = true;
    content.hidden = false;
  };

  const load = async (force = false) => {
    if (!isSignedIn() || loading) return;
    const fromDayKey = fromInput.value;
    const toDayKey = toInput.value;
    if (!isDayKey(fromDayKey) || !isDayKey(toDayKey) || fromDayKey > toDayKey) {
      content.hidden = true;
      showMessage("Choose a valid date range.", "error");
      return;
    }
    const dayKeys = dayKeysBetween(fromDayKey, toDayKey);
    if (dayKeys.length > MAX_RANGE_DAYS) {
      content.hidden = true;
      showMessage(`Choose a range of at most ${MAX_RANGE_DAYS} days.`, "error");
      return;
    }
    if (force) {
      snapshot = null;
      ranges.clear();
    }
    const key = `${fromDayKey}|${toDayKey}`;
    const cached = ranges.get(key);
    if (snapshot && cached) {
      render(dayKeys, cached);
      return;
    }
    loading = true;
    refresh.disabled = true;
    content.hidden = true;
    showMessage("Loading user statistics…");
    try {
      const db = getFirestore(getFirebaseApp());
      snapshot ||= await fetchSnapshot(db);
      const counts = cached || (await fetchNewUsers(db, dayKeys));
      // Today's count keeps growing, so it is never reused from the cache.
      if (!dayKeys.includes(today())) ranges.set(key, counts);
      render(dayKeys, counts);
    } catch (error) {
      content.hidden = true;
      showMessage(loadFailureMessage("user statistics", error), "error");
    } finally {
      loading = false;
      refresh.disabled = false;
    }
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void load();
  });
  refresh.addEventListener("click", () => void load(true));
  attachChartTooltip(chart, tooltip, (dayKey) => {
    const day = chartDays.find((item) => item.dayKey === dayKey);
    if (day) {
      renderChartTooltip(tooltip, day, [NEW_USERS_SERIES], (value) =>
        NUMBER_FORMAT.format(value),
      );
    }
    return Boolean(day);
  });

  return {
    load,
    reset() {
      snapshot = null;
      shown = null;
      ranges.clear();
      content.hidden = true;
      freshness.hidden = true;
      showMessage("Loading user statistics…");
    },
  };
}
