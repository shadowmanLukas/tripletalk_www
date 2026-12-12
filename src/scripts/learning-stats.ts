import {
  collection,
  collectionGroup,
  doc,
  documentId,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  query,
  where,
  type Firestore,
} from "firebase/firestore";
import { getFirebaseApp } from "../lib/firebase/client";
import { isDayKey, shiftDayKey, weekStartDayKey } from "../lib/function-stats";
import {
  COHORT_WEEKS,
  DAILY_GOAL,
  HISTORY_DAYS,
  IDLE_AFTER_DAYS,
  INTENSITY_SERIES,
  PERIOD_DAYS,
  PLAN_LABELS,
  REGULAR_MIN_DAYS,
  TOP_LEARNERS_LIMIT,
  activePlan,
  buildCohorts,
  buildIntensityChart,
  filterLearners,
  isInternalTester,
  learningDayWindow,
  latestDevice,
  learnerPlatform,
  mapLearnerProfile,
  mapLearningDay,
  payingUsers,
  periodDayKeys,
  summarizeLearning,
  topLearners,
  warsawDayKey,
  type Cohort,
  type LearnerDetails,
  type LearnerFilter,
  type LearnerProfile,
  type LearningDay,
  type LearningSummary,
  type PeriodDays,
  type TopLearner,
} from "../lib/learning-stats";
import { mapPremiumSummary } from "../lib/user-stats";
import type { ChartDay } from "../lib/stats";
import {
  attachChartTooltip,
  element,
  renderChartLegend,
  renderChartTooltip,
  renderUsageChart,
} from "./admin-chart";
import {
  errorCode,
  labelled,
  loadFailureMessage,
  renderMessageText,
  timestampToDate,
} from "./admin-stats";

const NUMBER_FORMAT = new Intl.NumberFormat("pl-PL");
const AVERAGE_FORMAT = new Intl.NumberFormat("pl-PL", {
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
});
const PERCENT_FORMAT = new Intl.NumberFormat("pl-PL", {
  style: "percent",
  maximumFractionDigits: 0,
});
const LOCAL_DATE_TIME = new Intl.DateTimeFormat("pl-PL", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Warsaw",
});
const SHORT_DAY = new Intl.DateTimeFormat("pl-PL", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
// Firestore's maximum query limit.
const MAX_LEARNING_DAYS = 10000;
// Firestore's maximum number of values in an `in` filter.
const IN_BATCH = 30;
const ZONE_LABEL = "(local day)";

type DetailsProblem = "rule" | "error" | null;

interface LoadedData {
  todayKey: string;
  days: LearningDay[];
  profiles: Map<string, LearnerProfile>;
  /** Accounts created since the oldest cohort week, testers excluded. */
  newAccounts: LearnerProfile[];
  paying: number | null;
  payingCountedAt: Date | null;
  truncated: boolean;
  excludedTesters: number;
  loadedAt: Date;
}

function chunks<T>(items: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let start = 0; start < items.length; start += size) {
    result.push(items.slice(start, start + size));
  }
  return result;
}

async function fetchLearningDays(
  db: Firestore,
  todayKey: string,
): Promise<{ days: LearningDay[]; truncated: boolean; testers: Set<string> }> {
  const since = learningDayWindow(shiftDayKey(todayKey, -(HISTORY_DAYS - 1)));
  const snapshot = await labelled(
    `learning days of the last ${HISTORY_DAYS} days`,
    getDocs(
      query(
        collectionGroup(db, "learningStats"),
        where("date", ">=", since.start),
        limit(MAX_LEARNING_DAYS),
      ),
    ),
  );
  const testers = new Set<string>();
  const days = snapshot.docs.flatMap((item) => {
    const uid = item.ref.parent.parent?.id || "";
    if (isInternalTester(uid)) {
      testers.add(uid);
      return [];
    }
    const date = timestampToDate(item.data().date);
    // The document id is the learner's local day key.
    const dayKey = isDayKey(item.id) ? item.id : date ? warsawDayKey(date) : "";
    const day = mapLearningDay(uid, dayKey, item.data());
    return day ? [day] : [];
  });
  return {
    days,
    truncated: snapshot.docs.length >= MAX_LEARNING_DAYS,
    testers,
  };
}

async function fetchProfiles(
  db: Firestore,
  uids: string[],
): Promise<LearnerProfile[]> {
  const users = collection(db, "users");
  const batches = await Promise.all(
    chunks(uids, IN_BATCH).map((batch) =>
      labelled(
        "profiles of learners",
        getDocs(query(users, where(documentId(), "in", batch))),
      ),
    ),
  );
  return batches.flatMap((snapshot) =>
    snapshot.docs.map((item) =>
      mapLearnerProfile(
        item.id,
        item.data(),
        timestampToDate(item.data().createdAt),
      ),
    ),
  );
}

async function fetchNewAccounts(
  db: Firestore,
  todayKey: string,
): Promise<{ profiles: LearnerProfile[]; testers: Set<string> }> {
  const oldestWeek = shiftDayKey(
    weekStartDayKey(todayKey),
    -7 * (COHORT_WEEKS - 1),
  );
  const snapshot = await labelled(
    "accounts of the last weeks",
    getDocs(
      query(
        collection(db, "users"),
        where("createdAt", ">=", learningDayWindow(oldestWeek).start),
      ),
    ),
  );
  const testers = new Set<string>();
  const profiles = snapshot.docs.flatMap((item) => {
    if (isInternalTester(item.id)) {
      testers.add(item.id);
      return [];
    }
    return [
      mapLearnerProfile(
        item.id,
        item.data(),
        timestampToDate(item.data().createdAt),
      ),
    ];
  });
  return { profiles, testers };
}

async function fetchPaying(
  db: Firestore,
): Promise<{ paying: number | null; countedAt: Date | null }> {
  const summary = await labelled(
    "statistics/premium",
    getDoc(doc(db, "statistics", "premium")),
  );
  if (!summary.exists()) return { paying: null, countedAt: null };
  const data = summary.data();
  const mapped = mapPremiumSummary(data, timestampToDate(data.countedAt));
  return {
    paying: payingUsers(mapped.premiumBySource),
    countedAt: mapped.countedAt,
  };
}

async function fetchData(db: Firestore): Promise<LoadedData> {
  const todayKey = warsawDayKey(new Date());
  const [learning, accounts, paying] = await Promise.all([
    fetchLearningDays(db, todayKey),
    fetchNewAccounts(db, todayKey),
    fetchPaying(db),
  ]);
  const profiles = new Map(
    accounts.profiles.map((profile) => [profile.uid, profile]),
  );
  const missing = [...new Set(learning.days.map((day) => day.uid))].filter(
    (uid) => !profiles.has(uid),
  );
  for (const profile of await fetchProfiles(db, missing)) {
    profiles.set(profile.uid, profile);
  }
  return {
    todayKey,
    days: learning.days,
    profiles,
    newAccounts: accounts.profiles,
    paying: paying.paying,
    payingCountedAt: paying.countedAt,
    truncated: learning.truncated,
    excludedTesters: new Set([...learning.testers, ...accounts.testers]).size,
    loadedAt: new Date(),
  };
}

/** Plan and device of one learner. Reading them needs
 * firebase-rules/admin-learning-stats.rules.patch. */
async function fetchDetails(
  db: Firestore,
  uid: string,
  now: Date,
): Promise<LearnerDetails> {
  const [entitlement, devices] = await Promise.all([
    labelled(
      "learner entitlement",
      getDoc(doc(db, "users", uid, "private", "monetization")),
    ),
    labelled(
      "learner devices",
      getDocs(collection(db, "users", uid, "devices")),
    ),
  ]);
  const data = entitlement.data();
  const plan = activePlan(
    data
      ? {
          premiumSource: data.premiumSource,
          premiumExpiresAt: timestampToDate(data.premiumExpiresAt),
          trialExpiresAt: timestampToDate(data.trialExpiresAt),
          rewardPremiumExpiresAt: timestampToDate(data.rewardPremiumExpiresAt),
          rewardPremiumBankDays: data.rewardPremiumBankDays,
        }
      : null,
    now,
  );
  const device = latestDevice(
    devices.docs.map((item) => ({
      platform: item.data().platform,
      appVersion: item.data().appVersion,
      status: item.data().status,
      lastSeenAt: timestampToDate(item.data().lastSeenAt),
    })),
  );
  return { plan, ...device };
}

export function renderLearningTotals(
  container: HTMLElement,
  summary: LearningSummary,
  periodDays: number,
  paying: number | null,
  payingCountedAt: Date | null,
): void {
  const values: Record<string, string> = {
    today: NUMBER_FORMAT.format(summary.learnersToday),
    "today-goal": `${NUMBER_FORMAT.format(summary.goalToday)} reached the daily goal`,
    "learners-label": `Learners, last ${periodDays} days`,
    learners: NUMBER_FORMAT.format(summary.learners),
    "learner-days": `${NUMBER_FORMAT.format(summary.learnerDays)} learner-days`,
    regular: NUMBER_FORMAT.format(summary.regular),
    "regular-note": `Learned on ${REGULAR_MIN_DAYS}+ of ${periodDays} days`,
    "goal-share":
      summary.goalShare === null
        ? "—"
        : PERCENT_FORMAT.format(summary.goalShare),
    average:
      summary.averageCards === null
        ? "—"
        : AVERAGE_FORMAT.format(summary.averageCards),
    median:
      summary.medianCards === null
        ? "No learner-days"
        : `Median ${NUMBER_FORMAT.format(summary.medianCards)} · goal ${DAILY_GOAL}`,
    paying: paying === null ? "—" : NUMBER_FORMAT.format(paying),
    "paying-note":
      paying === null
        ? "Not counted yet"
        : `App Store and Google Play${payingCountedAt ? `, ${LOCAL_DATE_TIME.format(payingCountedAt)}` : ""}`,
  };
  container.querySelectorAll<HTMLElement>("[data-ls-total]").forEach((node) => {
    node.textContent = values[node.dataset.lsTotal || ""] ?? "—";
  });
}

function lastLearnedText(learner: TopLearner): string {
  if (learner.idleDays === 0) return "Today";
  if (learner.idleDays === 1) return "Yesterday";
  return `${NUMBER_FORMAT.format(learner.idleDays)} days ago`;
}

function streakText(profile: LearnerProfile | null): string {
  if (!profile || profile.streakCurrent === null) return "—";
  return `${NUMBER_FORMAT.format(profile.streakCurrent)} · best ${NUMBER_FORMAT.format(profile.streakLongest ?? 0)}`;
}

function platformLabel(platform: string | null): string {
  if (platform === "ios") return "iOS";
  if (platform === "android") return "Android";
  return "Unknown";
}

export function renderTopLearners(
  body: HTMLElement,
  learners: TopLearner[],
  periodKeys: string[],
  details: ReadonlyMap<string, LearnerDetails>,
): void {
  if (!learners.length) {
    const row = element("tr");
    const cell = element("td", "is-dim", "No learners in this period.");
    cell.colSpan = 10;
    row.append(cell);
    body.replaceChildren(row);
    return;
  }
  body.replaceChildren(
    ...learners.map((learner, index) => {
      const info = details.get(learner.uid);
      const row = element("tr");

      const user = element("span", "ls-user");
      const version = info?.appVersion ? ` ${info.appVersion}` : "";
      user.append(
        element(
          "span",
          "ls-platform",
          platformLabel(learnerPlatform(learner, details)),
        ),
        element("span", "mono", learner.uid.slice(0, 6)),
      );
      user.title = `${learner.uid}${version}`;

      const strip = element("span", "ls-strip");
      strip.setAttribute(
        "aria-label",
        `Learned on ${learner.days} of ${periodKeys.length} days`,
      );
      learner.strip.forEach((state, dayIndex) => {
        const mark = element("span");
        if (state) mark.className = state === "goal" ? "is-goal" : "is-learned";
        mark.title = SHORT_DAY.format(
          new Date(`${periodKeys[dayIndex]}T00:00:00Z`),
        );
        strip.append(mark);
      });

      const plan = info?.plan;
      const planCell = element("td");
      planCell.append(
        element(
          "span",
          `stats-tag${plan === "apple" || plan === "google" || plan === "other" ? " ls-plan-paid" : ""}`,
          plan ? PLAN_LABELS[plan] : "—",
        ),
      );

      const last = element("td", undefined, lastLearnedText(learner));
      if (learner.idleDays >= IDLE_AFTER_DAYS) {
        last.append(element("span", "stats-tag stats-tag-alert", "Idle"));
      }

      const userCell = element("td");
      userCell.append(user);
      const stripCell = element("td");
      stripCell.append(strip);
      row.append(
        element("td", "numeric", String(index + 1)),
        userCell,
        stripCell,
        element("td", "numeric", NUMBER_FORMAT.format(learner.days)),
        element("td", "numeric", NUMBER_FORMAT.format(learner.cards)),
        element("td", "numeric", NUMBER_FORMAT.format(learner.goalDays)),
        element(
          "td",
          "numeric",
          learner.profile
            ? NUMBER_FORMAT.format(learner.profile.knownTotal)
            : "—",
        ),
        element("td", "numeric", streakText(learner.profile)),
        planCell,
        last,
      );
      return row;
    }),
  );
}

function shareText(count: number, total: number): string {
  if (!total) return NUMBER_FORMAT.format(count);
  return `${NUMBER_FORMAT.format(count)} (${PERCENT_FORMAT.format(count / total)})`;
}

export function renderCohorts(body: HTMLElement, cohorts: Cohort[]): void {
  body.replaceChildren(
    ...cohorts.map((cohort) => {
      const row = element("tr");
      const week = element(
        "td",
        undefined,
        `${SHORT_DAY.format(new Date(`${cohort.weekStart}T00:00:00Z`))} – ${SHORT_DAY.format(new Date(`${cohort.weekEnd}T00:00:00Z`))}`,
      );
      if (cohort.current) week.append(element("span", "stats-tag", "Running"));
      row.append(
        week,
        element("td", "numeric", NUMBER_FORMAT.format(cohort.accounts)),
        element(
          "td",
          "numeric",
          shareText(cohort.learnedFirstDay, cohort.accounts),
        ),
        element(
          "td",
          "numeric",
          shareText(cohort.learnedTwoDays, cohort.accounts),
        ),
        element(
          "td",
          "numeric",
          shareText(cohort.learnedRegular, cohort.accounts),
        ),
      );
      return row;
    }),
  );
}

export interface LearningStatsView {
  load(force?: boolean): Promise<void>;
  reset(): void;
}

export function createLearningStatsView(
  section: HTMLElement,
  isSignedIn: () => boolean,
): LearningStatsView {
  const find = <T extends HTMLElement>(selector: string) =>
    section.querySelector<T>(selector)!;
  const refresh = find<HTMLButtonElement>("#ls-refresh-button");
  const message = find<HTMLElement>("#ls-message");
  const content = find<HTMLElement>("#ls-content");
  const freshness = find<HTMLElement>("#ls-freshness");
  const note = find<HTMLElement>("#ls-note");
  const totals = find<HTMLElement>("#ls-totals");
  const chart = find<HTMLElement>("#ls-chart");
  const chartSummary = find<HTMLElement>("#ls-chart-summary");
  const legend = find<HTMLElement>("#ls-legend");
  const tooltip = find<HTMLElement>("#ls-tooltip");
  const topRows = find<HTMLElement>("#ls-top-rows");
  const topTitle = find<HTMLElement>("#ls-top-title");
  const topNote = find<HTMLElement>("#ls-top-note");
  const cohortRows = find<HTMLElement>("#ls-cohort-rows");
  const periodButtons = Array.from(
    section.querySelectorAll<HTMLButtonElement>("[data-ls-period]"),
  );
  const filterButtons = Array.from(
    section.querySelectorAll<HTMLButtonElement>("[data-ls-filter]"),
  );
  const series = [...INTENSITY_SERIES];

  let data: LoadedData | null = null;
  let period: PeriodDays = 14;
  let filter: LearnerFilter = "all";
  let chartDays: ChartDay[] = [];
  const details = new Map<string, LearnerDetails>();
  let detailsProblem: DetailsProblem = null;
  let loading = false;
  let generation = 0;

  const showMessage = (text: string, kind = "") => {
    message.hidden = false;
    renderMessageText(message, text);
    message.dataset.kind = kind;
  };

  const shownLearners = () => {
    if (!data) return [];
    const ranked = topLearners(data.days, data.profiles, data.todayKey, period);
    return filterLearners(ranked, filter, details).slice(0, TOP_LEARNERS_LIMIT);
  };

  const renderNotes = () => {
    if (!data) return;
    const notes: string[] = [];
    if (data.truncated) {
      notes.push(
        `At least ${NUMBER_FORMAT.format(MAX_LEARNING_DAYS)} learning days were read (the query limit); numbers may be too low.`,
      );
    }
    if (detailsProblem === "rule") {
      notes.push(
        "Plans and devices are not readable yet: apply and deploy firebase-rules/admin-learning-stats.rules.patch. Platform comes from the user document until then.",
      );
    } else if (detailsProblem === "error") {
      notes.push(
        "Plans and devices could not be read; see the browser console for the Firestore error.",
      );
    }
    note.hidden = !notes.length;
    note.textContent = notes.join(" ");
  };

  const renderTable = () => {
    if (!data) return;
    const learners = shownLearners();
    renderTopLearners(
      topRows,
      learners,
      periodDayKeys(data.todayKey, period),
      details,
    );
    filterButtons.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.lsFilter === filter),
      ),
    );
    topTitle.textContent = `Top learners, last ${period} days`;
    topNote.textContent = `Ranked by learning days, then cards marked as known. Streak is the app's streak of days with the daily goal (${DAILY_GOAL} cards). Idle: no learning for ${IDLE_AFTER_DAYS}+ days. Hover a user for the full uid and app version.`;
    renderNotes();
    void loadDetails(learners);
  };

  /** Reads plan and device of the shown learners that are not read yet. */
  const loadDetails = async (learners: TopLearner[]) => {
    // After a failure the shown rows keep "—" until Refresh, so a broken
    // read is not retried on every render.
    if (detailsProblem) return;
    const missing = learners.filter((learner) => !details.has(learner.uid));
    if (!missing.length) return;
    const current = generation;
    const db = getFirestore(getFirebaseApp());
    const now = new Date();
    const results = await Promise.allSettled(
      missing.map((learner) => fetchDetails(db, learner.uid, now)),
    );
    if (current !== generation) return;
    let failure: unknown = null;
    results.forEach((result, index) => {
      if (result.status === "fulfilled") {
        details.set(missing[index].uid, result.value);
      } else {
        failure ||= result.reason;
      }
    });
    if (failure) {
      console.error("[admin] Learner plans unavailable", failure);
      detailsProblem =
        errorCode(failure) === "permission-denied" ? "rule" : "error";
    }
    if (results.some((result) => result.status === "fulfilled") || failure) {
      renderTable();
    }
  };

  const render = () => {
    if (!data) return;
    periodButtons.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(Number(button.dataset.lsPeriod) === period),
      ),
    );
    const summary = summarizeLearning(data.days, data.todayKey, period);
    renderLearningTotals(
      totals,
      summary,
      period,
      data.paying,
      data.payingCountedAt,
    );
    chartDays = buildIntensityChart(data.days, data.todayKey, period);
    renderChartLegend(legend, series, false, (name) => name);
    renderUsageChart(
      chart,
      chartDays,
      series,
      (value) => NUMBER_FORMAT.format(value),
      undefined,
      ZONE_LABEL,
    );
    const goalDays = chartDays.reduce(
      (sum, day) =>
        sum +
        (day.segments.find((segment) => segment.series === series[2])?.value ||
          0),
      0,
    );
    chartSummary.textContent = `${AVERAGE_FORMAT.format(summary.learnerDays / period)} learners per day · ${NUMBER_FORMAT.format(goalDays)} days with ${DAILY_GOAL}+ cards`;
    renderCohorts(
      cohortRows,
      buildCohorts(data.newAccounts, data.days, data.todayKey),
    );
    renderTable();
    freshness.hidden = false;
    freshness.textContent = `Loaded ${LOCAL_DATE_TIME.format(data.loadedAt)} (Polish time). Days are the learner's local dates; ${NUMBER_FORMAT.format(data.excludedTesters)} test ${data.excludedTesters === 1 ? "account is" : "accounts are"} left out.`;
    message.hidden = true;
    content.hidden = false;
  };

  const load = async (force = false) => {
    if (!isSignedIn() || loading) return;
    if (data && !force) {
      render();
      return;
    }
    loading = true;
    generation += 1;
    refresh.disabled = true;
    content.hidden = true;
    details.clear();
    detailsProblem = null;
    showMessage("Loading learning statistics…");
    try {
      data = await fetchData(getFirestore(getFirebaseApp()));
      render();
    } catch (error) {
      data = null;
      content.hidden = true;
      showMessage(loadFailureMessage("learning statistics", error), "error");
    } finally {
      loading = false;
      refresh.disabled = false;
    }
  };

  refresh.addEventListener("click", () => void load(true));
  periodButtons.forEach((button) =>
    button.addEventListener("click", () => {
      const value = Number(button.dataset.lsPeriod);
      period = (PERIOD_DAYS as readonly number[]).includes(value)
        ? (value as PeriodDays)
        : 14;
      render();
    }),
  );
  filterButtons.forEach((button) =>
    button.addEventListener("click", () => {
      const value = button.dataset.lsFilter;
      filter =
        value === "ios" || value === "android" || value === "idle"
          ? value
          : "all";
      renderTable();
    }),
  );
  attachChartTooltip(chart, tooltip, (dayKey) => {
    const day = chartDays.find((item) => item.dayKey === dayKey);
    if (day) {
      renderChartTooltip(
        tooltip,
        day,
        series,
        (value) => NUMBER_FORMAT.format(value),
        (name) => name,
        undefined,
        ZONE_LABEL,
      );
    }
    return Boolean(day);
  });

  return {
    load,
    reset() {
      generation += 1;
      data = null;
      details.clear();
      detailsProblem = null;
      content.hidden = true;
      freshness.hidden = true;
      showMessage("Loading learning statistics…");
    },
  };
}
