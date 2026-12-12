import { describe, expect, it } from "vitest";
import {
  INTENSITY_SERIES,
  activePlan,
  latestDevice,
  buildCohorts,
  buildIntensityChart,
  filterLearners,
  isInternalTester,
  learningDayWindow,
  mapLearnerProfile,
  mapLearningDay,
  payingUsers,
  periodDayKeys,
  platformOf,
  summarizeLearning,
  topLearners,
  warsawDayKey,
  type LearnerProfile,
  type LearningDay,
} from "../src/lib/learning-stats";

const TODAY = "2026-12-12";

function day(
  uid: string,
  dayKey: string,
  known: number,
  goalReached = known >= 30,
): LearningDay {
  return { uid, dayKey, known, goalReached };
}

const days: LearningDay[] = [
  day("a", "2026-12-12", 24, false),
  day("a", "2026-12-10", 31),
  day("a", "2026-12-07", 29),
  day("a", "2026-12-06", 30),
  day("b", "2026-12-12", 75),
  day("b", "2026-12-11", 5),
  day("c", "2026-12-09", 12),
  day("c", "2026-11-20", 40),
];

const profiles = new Map<string, LearnerProfile>([
  [
    "a",
    {
      uid: "a",
      platform: "android",
      createdDayKey: "2026-11-25",
      knownTotal: 482,
      streakCurrent: 1,
      streakLongest: 8,
    },
  ],
  [
    "b",
    {
      uid: "b",
      platform: "ios",
      createdDayKey: "2026-12-11",
      knownTotal: 80,
      streakCurrent: 1,
      streakLongest: 1,
    },
  ],
  [
    "c",
    {
      uid: "c",
      platform: null,
      createdDayKey: "2026-12-09",
      knownTotal: 52,
      streakCurrent: 0,
      streakLongest: 1,
    },
  ],
]);

describe("learning statistics", () => {
  it("maps only real learning days", () => {
    expect(
      mapLearningDay("u", "2026-12-12", {
        knownFlashcards: 31,
        goalReached: true,
      }),
    ).toEqual({
      uid: "u",
      dayKey: "2026-12-12",
      known: 31,
      goalReached: true,
    });
    expect(
      mapLearningDay("u", "2026-12-12", { knownFlashcards: 0 }),
    ).toBeNull();
    expect(mapLearningDay("u", "not-a-day", { knownFlashcards: 3 })).toBeNull();
    expect(mapLearningDay("", "2026-12-12", { knownFlashcards: 3 })).toBeNull();
  });

  it("reads the platform and the app streak from the user document", () => {
    expect(platformOf({ adsConsent: { platform: "android" } })).toBe("android");
    expect(platformOf({ notificationPermission: { platform: "ios" } })).toBe(
      "ios",
    );
    expect(platformOf({ adsConsent: { platform: "web" } })).toBeNull();
    expect(platformOf({})).toBeNull();
    const profile = mapLearnerProfile(
      "u",
      {
        knownFlashcardsTotal: 482,
        learningStreak: { current: 1, longest: 8 },
        adsConsent: { platform: "android" },
      },
      new Date("2026-11-24T23:30:00Z"),
    );
    expect(profile).toEqual({
      uid: "u",
      platform: "android",
      createdDayKey: "2026-11-25",
      knownTotal: 482,
      streakCurrent: 1,
      streakLongest: 8,
    });
    expect(mapLearnerProfile("u", {}, null).streakCurrent).toBeNull();
  });

  it("matches learning days by the user's local date", () => {
    const window = learningDayWindow("2026-10-01");
    expect(window.start.toISOString()).toBe("2026-09-30T12:00:00.000Z");
    expect(window.end.toISOString()).toBe("2026-10-01T12:00:00.000Z");
    // Local midnight of 1 October in Warsaw (UTC+2) and New York (UTC−4).
    const warsaw = new Date("2026-09-30T22:00:00Z");
    const newYork = new Date("2026-10-01T04:00:00Z");
    for (const date of [warsaw, newYork]) {
      expect(date >= window.start && date < window.end).toBe(true);
    }
  });

  it("uses Polish dates for day keys", () => {
    expect(warsawDayKey(new Date("2026-12-11T23:30:00Z"))).toBe("2026-12-12");
    expect(periodDayKeys(TODAY, 3)).toEqual([
      "2026-12-10",
      "2026-12-11",
      "2026-12-12",
    ]);
  });

  it("summarizes the period", () => {
    const summary = summarizeLearning(days, TODAY, 7);
    expect(summary).toMatchObject({
      learnersToday: 2,
      goalToday: 1,
      learners: 3,
      regular: 1,
      learnerDays: 7,
      medianCards: 29,
    });
    expect(summary.goalShare).toBeCloseTo(3 / 7);
    expect(summary.averageCards).toBeCloseTo(206 / 7);
    expect(summarizeLearning([], TODAY, 7)).toMatchObject({
      learners: 0,
      goalShare: null,
      averageCards: null,
      medianCards: null,
    });
  });

  it("stacks learners per day by cards known", () => {
    const chart = buildIntensityChart(days, TODAY, 3);
    expect(chart.map((item) => item.dayKey)).toEqual([
      "2026-12-10",
      "2026-12-11",
      "2026-12-12",
    ]);
    expect(chart[2]).toMatchObject({
      live: true,
      total: 2,
      segments: [
        { series: INTENSITY_SERIES[1], value: 1 },
        { series: INTENSITY_SERIES[2], value: 1 },
      ],
    });
    expect(chart[1].segments).toEqual([
      { series: INTENSITY_SERIES[0], value: 1 },
    ]);
  });

  it("ranks top learners and marks idle ones", () => {
    const top = topLearners(days, profiles, TODAY, 7);
    expect(top.map((learner) => learner.uid)).toEqual(["a", "b", "c"]);
    expect(top[0]).toMatchObject({
      days: 4,
      cards: 114,
      goalDays: 2,
      lastDayKey: "2026-12-12",
      idleDays: 0,
      strip: ["goal", "learned", null, null, "goal", null, "learned"],
    });
    expect(top[2]).toMatchObject({ idleDays: 3, lastDayKey: "2026-12-09" });
    expect(filterLearners(top, "idle").map((learner) => learner.uid)).toEqual([
      "c",
    ]);
    expect(filterLearners(top, "ios").map((learner) => learner.uid)).toEqual([
      "b",
    ]);
    expect(
      filterLearners(top, "android").map((learner) => learner.uid),
    ).toEqual(["a"]);
    expect(filterLearners(top, "all")).toHaveLength(3);
  });

  it("follows weekly cohorts of new accounts", () => {
    const cohorts = buildCohorts([...profiles.values()], days, TODAY, 3);
    expect(cohorts.map((cohort) => cohort.weekStart)).toEqual([
      "2026-12-07",
      "2026-11-30",
      "2026-11-23",
    ]);
    expect(cohorts[0]).toMatchObject({
      current: true,
      accounts: 2,
      learnedFirstDay: 2,
      learnedTwoDays: 2,
      learnedRegular: 0,
    });
    expect(cohorts[2]).toMatchObject({
      current: false,
      accounts: 1,
      learnedFirstDay: 0,
      learnedTwoDays: 1,
      learnedRegular: 1,
    });
  });

  it("recognizes the owner's test accounts", () => {
    expect(isInternalTester("ZUaudojOzZSbtYvCq4kE4lK2dAz1")).toBe(true);
    expect(isInternalTester("6ll7wRanything")).toBe(true);
    expect(isInternalTester("Klg3izJPhBWAj3KFvw7Zp3Uyozr2")).toBe(false);
  });

  it("decides the plan like countActivePremium", () => {
    const now = new Date("2026-12-12T10:00:00Z");
    const later = new Date("2027-03-12T08:22:00Z");
    const earlier = new Date("2026-12-01T00:00:00Z");
    const base = {
      premiumSource: "google",
      premiumExpiresAt: null,
      trialExpiresAt: null,
      rewardPremiumExpiresAt: null,
      rewardPremiumBankDays: 0,
    };
    expect(activePlan(null, now)).toBe("free");
    expect(activePlan({ ...base, premiumExpiresAt: later }, now)).toBe(
      "google",
    );
    expect(
      activePlan({ ...base, premiumSource: "x", premiumExpiresAt: later }, now),
    ).toBe("other");
    expect(
      activePlan(
        { ...base, premiumExpiresAt: earlier, trialExpiresAt: later },
        now,
      ),
    ).toBe("trial");
    expect(activePlan({ ...base, rewardPremiumExpiresAt: later }, now)).toBe(
      "reward",
    );
    expect(
      activePlan(
        {
          ...base,
          premiumExpiresAt: new Date("2026-12-10T00:00:00Z"),
          rewardPremiumBankDays: 7,
        },
        now,
      ),
    ).toBe("reward");
    expect(activePlan({ ...base, premiumExpiresAt: earlier }, now)).toBe(
      "free",
    );
  });

  it("takes platform and version from the latest active device", () => {
    expect(latestDevice([])).toEqual({ platform: null, appVersion: null });
    expect(
      latestDevice([
        {
          platform: "ios",
          appVersion: "1.0.9",
          status: "revoked",
          lastSeenAt: new Date("2026-12-11T00:00:00Z"),
        },
        {
          platform: "android",
          appVersion: "1.0.11",
          status: "active",
          lastSeenAt: new Date("2026-12-01T00:00:00Z"),
        },
      ]),
    ).toEqual({ platform: "android", appVersion: "1.0.11" });
  });

  it("filters by the device platform when it is known", () => {
    const top = topLearners(days, profiles, TODAY, 7);
    const details = new Map([
      [
        "c",
        { plan: "free" as const, platform: "ios" as const, appVersion: null },
      ],
    ]);
    expect(
      filterLearners(top, "ios", details).map((learner) => learner.uid),
    ).toEqual(["b", "c"]);
  });

  it("counts store subscriptions as paying users", () => {
    expect(
      payingUsers({ trial: 9, apple: 1, google: 2, reward: 3, other: 1 }),
    ).toBe(4);
    expect(payingUsers({})).toBe(0);
  });
});
