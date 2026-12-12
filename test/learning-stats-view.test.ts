// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import {
  renderCohorts,
  renderTopLearners,
} from "../src/scripts/learning-stats";
import type { TopLearner } from "../src/lib/learning-stats";

const learner: TopLearner = {
  uid: "<img src=x onerror=alert(1)>",
  profile: {
    uid: "x",
    platform: "android",
    createdDayKey: "2026-11-25",
    knownTotal: 482,
    streakCurrent: 1,
    streakLongest: 8,
  },
  strip: ["goal", null, "learned"],
  days: 2,
  cards: 61,
  goalDays: 1,
  lastDayKey: "2026-12-10",
  idleDays: 2,
};

describe("learning stats view", () => {
  it("renders top learners as text, with plan and idle badge", () => {
    const body = document.createElement("tbody");
    renderTopLearners(
      body,
      [learner],
      ["2026-12-08", "2026-12-09", "2026-12-10"],
      new Map([
        [
          learner.uid,
          { plan: "google", platform: "ios", appVersion: "1.0.11" },
        ],
      ]),
    );
    expect(body.querySelector("img")).toBeNull();
    const cells = Array.from(body.querySelectorAll("td")).map(
      (cell) => cell.textContent,
    );
    expect(cells[1]).toBe("iOS<img s");
    expect(cells[6]).toBe("482");
    expect(cells[7]).toBe("1 · best 8");
    expect(cells[8]).toBe("Google Play");
    expect(cells[9]).toBe("2 days agoIdle");
    expect(
      Array.from(body.querySelectorAll(".ls-strip span")).map(
        (mark) => mark.className,
      ),
    ).toEqual(["is-goal", "", "is-learned"]);
  });

  it("shows an empty state and cohort shares", () => {
    const body = document.createElement("tbody");
    renderTopLearners(body, [], [], new Map());
    expect(body.textContent).toBe("No learners in this period.");
    renderCohorts(body, [
      {
        weekStart: "2026-12-07",
        weekEnd: "2026-12-13",
        current: true,
        accounts: 4,
        learnedFirstDay: 2,
        learnedTwoDays: 1,
        learnedRegular: 0,
      },
    ]);
    const cells = Array.from(body.querySelectorAll("td")).map(
      (cell) => cell.textContent,
    );
    expect(cells[1]).toBe("4");
    expect(cells[2]).toBe("2 (50%)");
    expect(cells[0]).toContain("Running");
  });
});
