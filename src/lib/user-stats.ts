// Pure helpers for the User Stats view. Fields come from `users/{uid}`
// (written by the app and by monetization Cloud Functions in the tripletalk
// repository) and `users/{uid}/lessons/{lessonId}`. Learning activity is in
// the Learning Stats view (src/lib/learning-stats.ts).

export interface LessonTotals {
  lessons: number;
  flashcards: number;
}

export interface UserStatsSnapshot {
  users: number;
  premium: number;
  premiumBySource: Record<string, number>;
  authProviders: Record<string, number>;
  /** Every lesson, including ones imported from ready-made collections. */
  allLessons: LessonTotals;
  /** Lessons imported from ready-made collections. */
  commonLessons: LessonTotals;
}

export interface UserTotals {
  users: number;
  premium: number;
  premiumShare: number | null;
  lessons: number;
  flashcards: number;
  lessonsPerUser: number;
  flashcardsPerUser: number;
  flashcardsPerLesson: number;
}

/** Sign-in methods written to `users.authProvider` by the app. */
export const AUTH_PROVIDERS: Record<string, string> = {
  "google.com": "Google",
  "apple.com": "Apple",
  password: "Email and password",
};

/** Sources in `statistics/premium.bySource`, counted by the
 * countActivePremium Cloud Function from `users/{uid}/private/monetization`
 * (an active `premiumExpiresAt`, `trialExpiresAt` or Premium won with
 * streak badges, in that order). Any other source is shown as the
 * remainder row. */
export const PREMIUM_SOURCES: Record<string, string> = {
  trial: "Trial",
  reward: "Premium from streak badges",
  apple: "App Store subscription",
  google: "Google Play subscription",
};

export interface PremiumSummary {
  premium: number;
  premiumBySource: Record<string, number>;
  /** Paying users whose badge Premium days wait for the subscription to
   * end (counted as App Store / Google Play above). */
  rewardBanked: number;
  /** When the function counted; null when the summary is missing. */
  countedAt: Date | null;
}

/** Maps `statistics/premium`; a missing document gives zero counts. */
export function mapPremiumSummary(
  data: Record<string, unknown> | undefined,
  countedAt: Date | null,
): PremiumSummary {
  const bySource =
    data?.bySource && typeof data.bySource === "object"
      ? (data.bySource as Record<string, unknown>)
      : {};
  return {
    premium: nonNegative(Number(data?.active) || 0),
    premiumBySource: Object.fromEntries(
      Object.entries(bySource).map(([source, count]) => [
        source,
        nonNegative(Number(count) || 0),
      ]),
    ),
    rewardBanked: nonNegative(Number(data?.rewardBanked) || 0),
    countedAt: data ? countedAt : null,
  };
}

function nonNegative(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function summarizeUserCreatedLessons(
  lessons: Array<Record<string, unknown>>,
): LessonTotals {
  const userCreated = lessons.filter(
    (lesson) => lesson.createdFromCommonCollection !== true,
  );
  const flashcards = userCreated.reduce(
    (total, lesson) => total + nonNegative(Number(lesson.flashcardCount || 0)),
    0,
  );
  return { lessons: userCreated.length, flashcards };
}

export function deriveUserTotals(snapshot: UserStatsSnapshot): UserTotals {
  const users = nonNegative(snapshot.users);
  const lessons = nonNegative(
    snapshot.allLessons.lessons - snapshot.commonLessons.lessons,
  );
  const flashcards = nonNegative(
    snapshot.allLessons.flashcards - snapshot.commonLessons.flashcards,
  );
  const premium = nonNegative(snapshot.premium);
  return {
    users,
    premium,
    premiumShare: users ? premium / users : null,
    lessons,
    flashcards,
    lessonsPerUser: users ? lessons / users : 0,
    flashcardsPerUser: users ? flashcards / users : 0,
    flashcardsPerLesson: lessons ? flashcards / lessons : 0,
  };
}

export const NEW_USERS_SERIES = "New users";
