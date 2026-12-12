import {
  dayKeysBetween,
  isDayKey,
  shiftDayKey,
  weekStartDayKey,
} from "./function-stats";
import { utcDayStart, type ChartDay } from "./stats";

// Pure helpers for the Learning Stats view. A learning day is one
// `users/{uid}/learningStats/{localDayKey}` document: the user marked at least
// one flashcard as known on that local date (`knownFlashcards`, and
// `goalReached` once the daily goal was met). Profiles come from `users/{uid}`.

/** Daily goal the app sets by default (`learningStreak.dailyGoal`). */
export const DAILY_GOAL = 30;
/** Learning days within the period that make a learner "regular". */
export const REGULAR_MIN_DAYS = 4;
/** Days without learning after which a learner is marked idle. */
export const IDLE_AFTER_DAYS = 2;
export const PERIOD_DAYS = [7, 14, 30] as const;
export type PeriodDays = (typeof PERIOD_DAYS)[number];
export const TOP_LEARNERS_LIMIT = 20;
export const COHORT_WEEKS = 4;
/** Learning days read: the longest period plus the oldest cohort week. */
export const HISTORY_DAYS = COHORT_WEEKS * 7 + 7;

/** The owner's test accounts, left out of every number. A test account
 * signed in again after a full wipe gets a new uid: add it here. */
const INTERNAL_TEST_UIDS: ReadonlySet<string> = new Set([
  "ACqj0AHbMLQxWA0z65vUH9GMAJD3",
  "EHKbwJjxjNYMXRgBz5KWqci76Mn2",
  "ZUaudojOzZSbtYvCq4kE4lK2dAz1",
]);
const INTERNAL_TEST_UID_PREFIXES = ["6ll7wR"];

export function isInternalTester(uid: string): boolean {
  return (
    INTERNAL_TEST_UIDS.has(uid) ||
    INTERNAL_TEST_UID_PREFIXES.some((prefix) => uid.startsWith(prefix))
  );
}

export const INTENSITY_SERIES = [
  "1–19 cards",
  "20–29 cards",
  `${DAILY_GOAL}+ cards`,
] as const;

const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;

/** `learningStats.date` is the user's local midnight. Local day D therefore
 * falls in [D 00:00 UTC − 12 h, D 00:00 UTC + 12 h) for time zones from
 * UTC−12 to UTC+12, which is how a day key is matched to learning days. */
export function learningDayWindow(dayKey: string): { start: Date; end: Date } {
  const midnight = utcDayStart(dayKey).getTime();
  return {
    start: new Date(midnight - TWELVE_HOURS_MS),
    end: new Date(midnight + TWELVE_HOURS_MS),
  };
}

export type Platform = "ios" | "android";
export type LearnerFilter = "all" | "ios" | "android" | "idle";

export interface LearningDay {
  uid: string;
  dayKey: string;
  known: number;
  goalReached: boolean;
}

export interface LearnerProfile {
  uid: string;
  platform: Platform | null;
  /** Account creation as a Europe/Warsaw day key. */
  createdDayKey: string | null;
  knownTotal: number;
  /** The app's streak (days with the daily goal met), not learning days. */
  streakCurrent: number | null;
  streakLongest: number | null;
}

function nonNegative(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0;
}

const WARSAW_DAY = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Warsaw",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Day key of the date in Poland, where nearly all learners are. */
export function warsawDayKey(date: Date): string {
  return WARSAW_DAY.format(date);
}

/** One learning day, or null when the document is not a counted day. */
export function mapLearningDay(
  uid: string,
  dayKey: string,
  data: Record<string, unknown>,
): LearningDay | null {
  const known = nonNegative(data.knownFlashcards);
  if (!uid || !isDayKey(dayKey) || known === 0) return null;
  return { uid, dayKey, known, goalReached: data.goalReached === true };
}

export function platformOf(data: Record<string, unknown>): Platform | null {
  for (const field of ["adsConsent", "notificationPermission"]) {
    const value = data[field];
    const platform =
      value && typeof value === "object"
        ? (value as Record<string, unknown>).platform
        : undefined;
    if (platform === "ios" || platform === "android") return platform;
  }
  return null;
}

export function mapLearnerProfile(
  uid: string,
  data: Record<string, unknown>,
  createdAt: Date | null,
): LearnerProfile {
  const streak =
    data.learningStreak && typeof data.learningStreak === "object"
      ? (data.learningStreak as Record<string, unknown>)
      : null;
  return {
    uid,
    platform: platformOf(data),
    createdDayKey: createdAt ? warsawDayKey(createdAt) : null,
    knownTotal: nonNegative(data.knownFlashcardsTotal),
    streakCurrent: streak ? nonNegative(streak.current) : null,
    streakLongest: streak ? nonNegative(streak.longest) : null,
  };
}

export function periodDayKeys(todayKey: string, days: number): string[] {
  return dayKeysBetween(shiftDayKey(todayKey, -(days - 1)), todayKey);
}

function daysBetween(fromDayKey: string, toDayKey: string): number {
  return Math.round(
    (Date.parse(`${toDayKey}T00:00:00Z`) -
      Date.parse(`${fromDayKey}T00:00:00Z`)) /
      86_400_000,
  );
}

export interface LearningSummary {
  learnersToday: number;
  goalToday: number;
  learners: number;
  regular: number;
  learnerDays: number;
  /** Share of learner-days with the daily goal met; null without days. */
  goalShare: number | null;
  averageCards: number | null;
  medianCards: number | null;
}

function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function inPeriod(days: LearningDay[], keys: string[]): LearningDay[] {
  const wanted = new Set(keys);
  return days.filter((day) => wanted.has(day.dayKey));
}

export function summarizeLearning(
  days: LearningDay[],
  todayKey: string,
  periodDays: number,
): LearningSummary {
  const period = inPeriod(days, periodDayKeys(todayKey, periodDays));
  const today = days.filter((day) => day.dayKey === todayKey);
  const perUser = new Map<string, number>();
  for (const day of period) {
    perUser.set(day.uid, (perUser.get(day.uid) || 0) + 1);
  }
  const cards = period.map((day) => day.known);
  return {
    learnersToday: new Set(today.map((day) => day.uid)).size,
    goalToday: new Set(
      today.filter((day) => day.goalReached).map((day) => day.uid),
    ).size,
    learners: perUser.size,
    regular: [...perUser.values()].filter((count) => count >= REGULAR_MIN_DAYS)
      .length,
    learnerDays: period.length,
    goalShare: period.length
      ? period.filter((day) => day.goalReached).length / period.length
      : null,
    averageCards: cards.length
      ? cards.reduce((sum, value) => sum + value, 0) / cards.length
      : null,
    medianCards: median(cards),
  };
}

function intensityOf(known: number): (typeof INTENSITY_SERIES)[number] {
  if (known >= DAILY_GOAL) return INTENSITY_SERIES[2];
  if (known >= 20) return INTENSITY_SERIES[1];
  return INTENSITY_SERIES[0];
}

/** Learners per day, stacked by how many cards they marked as known. */
export function buildIntensityChart(
  days: LearningDay[],
  todayKey: string,
  periodDays: number,
): ChartDay[] {
  return periodDayKeys(todayKey, periodDays).map((dayKey) => {
    const counts = new Map<string, number>();
    for (const day of days) {
      if (day.dayKey !== dayKey) continue;
      const series = intensityOf(day.known);
      counts.set(series, (counts.get(series) || 0) + 1);
    }
    const segments = INTENSITY_SERIES.filter((series) =>
      counts.get(series),
    ).map((series) => ({ series, value: counts.get(series) || 0 }));
    return {
      dayKey,
      live: dayKey === todayKey,
      aggregated: true,
      unpriced: false,
      total: segments.reduce((sum, segment) => sum + segment.value, 0),
      segments,
    };
  });
}

export interface TopLearner {
  uid: string;
  profile: LearnerProfile | null;
  /** One entry per period day, oldest first. */
  strip: Array<"goal" | "learned" | null>;
  days: number;
  cards: number;
  goalDays: number;
  lastDayKey: string;
  /** Whole days since the last learning day; 0 when the user learned today. */
  idleDays: number;
}

export function topLearners(
  days: LearningDay[],
  profiles: ReadonlyMap<string, LearnerProfile>,
  todayKey: string,
  periodDays: number,
): TopLearner[] {
  const keys = periodDayKeys(todayKey, periodDays);
  const lastDay = new Map<string, string>();
  for (const day of days) {
    if (day.dayKey > todayKey) continue;
    if ((lastDay.get(day.uid) || "") < day.dayKey) {
      lastDay.set(day.uid, day.dayKey);
    }
  }
  const byUser = new Map<string, LearningDay[]>();
  for (const day of inPeriod(days, keys)) {
    byUser.set(day.uid, [...(byUser.get(day.uid) || []), day]);
  }
  return [...byUser.entries()]
    .map(([uid, userDays]) => {
      const learned = new Map(
        userDays.map((day) => [
          day.dayKey,
          day.goalReached ? ("goal" as const) : ("learned" as const),
        ]),
      );
      const last = lastDay.get(uid) || userDays[0].dayKey;
      return {
        uid,
        profile: profiles.get(uid) || null,
        strip: keys.map((key) => learned.get(key) ?? null),
        days: learned.size,
        cards: userDays.reduce((sum, day) => sum + day.known, 0),
        goalDays: userDays.filter((day) => day.goalReached).length,
        lastDayKey: last,
        idleDays: Math.max(daysBetween(last, todayKey), 0),
      };
    })
    .sort(
      (a, b) =>
        b.days - a.days ||
        b.cards - a.cards ||
        b.lastDayKey.localeCompare(a.lastDayKey) ||
        a.uid.localeCompare(b.uid),
    );
}

export function filterLearners(
  learners: TopLearner[],
  filter: LearnerFilter,
  details?: ReadonlyMap<string, LearnerDetails>,
): TopLearner[] {
  if (filter === "idle") {
    return learners.filter((learner) => learner.idleDays >= IDLE_AFTER_DAYS);
  }
  if (filter === "ios" || filter === "android") {
    return learners.filter(
      (learner) => learnerPlatform(learner, details) === filter,
    );
  }
  return learners;
}

export interface Cohort {
  /** Monday of the week (Europe/Warsaw day keys). */
  weekStart: string;
  weekEnd: string;
  /** The week is still running. */
  current: boolean;
  accounts: number;
  learnedFirstDay: number;
  learnedTwoDays: number;
  learnedRegular: number;
}

/** New accounts per week and how many of them learned on the day the
 * account was created, on 2+ days and on REGULAR_MIN_DAYS+ days so far. */
export function buildCohorts(
  profiles: LearnerProfile[],
  days: LearningDay[],
  todayKey: string,
  weeks = COHORT_WEEKS,
): Cohort[] {
  const learnedDays = new Map<string, Set<string>>();
  for (const day of days) {
    const set = learnedDays.get(day.uid) || new Set<string>();
    set.add(day.dayKey);
    learnedDays.set(day.uid, set);
  }
  const thisWeek = weekStartDayKey(todayKey);
  return Array.from({ length: weeks }, (_, index) => {
    const weekStart = shiftDayKey(thisWeek, -7 * index);
    const weekEnd = shiftDayKey(weekStart, 6);
    const members = profiles.filter(
      (profile) =>
        profile.createdDayKey !== null &&
        profile.createdDayKey >= weekStart &&
        profile.createdDayKey <= weekEnd,
    );
    const count = (
      test: (profile: LearnerProfile, set: Set<string>) => boolean,
    ) =>
      members.filter((profile) =>
        test(profile, learnedDays.get(profile.uid) || new Set()),
      ).length;
    return {
      weekStart,
      weekEnd,
      current: weekEnd >= todayKey,
      accounts: members.length,
      learnedFirstDay: count((profile, set) =>
        set.has(profile.createdDayKey || ""),
      ),
      learnedTwoDays: count((_, set) => set.size >= 2),
      learnedRegular: count((_, set) => set.size >= REGULAR_MIN_DAYS),
    };
  });
}

/** Paying users from `statistics/premium.bySource`: store subscriptions,
 * including a paid one from an unknown store ("other"). */
export function payingUsers(bySource: Record<string, number>): number {
  return (
    nonNegative(bySource.apple) +
    nonNegative(bySource.google) +
    nonNegative(bySource.other)
  );
}

export type Plan = "google" | "apple" | "other" | "trial" | "reward" | "free";

export const PLAN_LABELS: Record<Plan, string> = {
  google: "Google Play",
  apple: "App Store",
  other: "Paid",
  trial: "Trial",
  reward: "Reward",
  free: "Free",
};

/** `users/{uid}/private/monetization` with timestamps already as dates. */
export interface Entitlement {
  premiumSource: unknown;
  premiumExpiresAt: Date | null;
  trialExpiresAt: Date | null;
  rewardPremiumExpiresAt: Date | null;
  rewardPremiumBankDays: unknown;
}

const DAY_MS = 86_400_000;

/** The active plan, decided as the countActivePremium function does
 * (functions/statistics/premiumStats.js): a store subscription wins over a
 * trial, a trial over Premium won with streak badges. */
export function activePlan(entitlement: Entitlement | null, now: Date): Plan {
  if (!entitlement) return "free";
  const nowMs = now.getTime();
  const paidEnd = entitlement.premiumExpiresAt?.getTime() ?? null;
  if (paidEnd !== null && paidEnd > nowMs) {
    return entitlement.premiumSource === "apple" ||
      entitlement.premiumSource === "google"
      ? entitlement.premiumSource
      : "other";
  }
  if ((entitlement.trialExpiresAt?.getTime() ?? 0) > nowMs) return "trial";
  const bank = Number.isInteger(entitlement.rewardPremiumBankDays)
    ? (entitlement.rewardPremiumBankDays as number)
    : 0;
  const ends = [
    entitlement.rewardPremiumExpiresAt?.getTime() ?? null,
    bank > 0 && paidEnd !== null ? paidEnd + bank * DAY_MS : null,
  ].filter((end): end is number => end !== null);
  return ends.length && Math.max(...ends) > nowMs ? "reward" : "free";
}

export interface DeviceInfo {
  platform: unknown;
  appVersion: unknown;
  status: unknown;
  lastSeenAt: Date | null;
}

export interface LearnerDetails {
  plan: Plan;
  platform: Platform | null;
  appVersion: string | null;
}

/** Platform and app version of the most recently seen signed-in device. */
export function latestDevice(devices: DeviceInfo[]): {
  platform: Platform | null;
  appVersion: string | null;
} {
  const seen = (device: DeviceInfo) => device.lastSeenAt?.getTime() ?? 0;
  const ordered = [...devices].sort(
    (a, b) =>
      Number(b.status === "active") - Number(a.status === "active") ||
      seen(b) - seen(a),
  );
  const device = ordered[0];
  if (!device) return { platform: null, appVersion: null };
  return {
    platform:
      device.platform === "ios" || device.platform === "android"
        ? device.platform
        : null,
    appVersion:
      typeof device.appVersion === "string" && device.appVersion
        ? device.appVersion
        : null,
  };
}

/** Platform from the devices when read, otherwise from the user document. */
export function learnerPlatform(
  learner: TopLearner,
  details?: ReadonlyMap<string, LearnerDetails>,
): Platform | null {
  return (
    details?.get(learner.uid)?.platform ?? learner.profile?.platform ?? null
  );
}
