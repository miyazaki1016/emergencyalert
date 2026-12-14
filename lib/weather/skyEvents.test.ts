import { describe, expect, it } from "vitest";
import {
  SKY_EVENTS,
  SKY_EVENT_MONTHS,
  daysUntil,
  isSkyEventPast,
  jstDateString,
  nextSkyEvent,
  skyEventsInMonth,
} from "./skyEvents";

describe("SKY_EVENTS seed", () => {
  it("is sorted by date and covers December 2026 and January 2027", () => {
    const dates = SKY_EVENTS.map((event) => event.date);
    expect(dates).toEqual([...dates].sort());
    expect(SKY_EVENT_MONTHS).toEqual(["2026-12", "2027-01"]);
  });

  it("carries an official source on every event", () => {
    for (const event of SKY_EVENTS) {
      expect(event.sourceUrl).toMatch(/^https:\/\//);
      if (event.kind === "絶景") {
        // Scenic entries are announced by their organizer or municipality,
        // so they name that source instead of NAOJ.
        expect(event.sourceLabel).toBeTruthy();
      } else {
        expect(event.sourceUrl).toMatch(/^https:\/\/www\.nao\.ac\.jp\//);
      }
    }
  });

  it("links the Motosuko Diamond Fuji to its own page", () => {
    const motosuko = SKY_EVENTS.find((event) => event.id.includes("motosuko"));
    expect(motosuko?.kind).toBe("絶景");
    expect(motosuko?.pagePath).toBe("/sky/motosuko-diamond-fuji");
    expect(motosuko?.date).toBe("2026-12-28");
    expect(motosuko?.note).toContain("8時02分");
    expect(motosuko?.sourceLabel).toBe("富士本栖湖リゾート公式ページ");
  });

  it("links the Geminids to its own page", () => {
    const geminids = SKY_EVENTS.find((event) => event.id.includes("geminids"));
    expect(geminids?.pagePath).toBe("/sky/2026-12-14-geminids");
    expect(geminids?.date).toBe("2026-12-14");
  });

  it("has the NAOJ-checked January Quadrantids", () => {
    const quadrantids = skyEventsInMonth("2027-01").find(
      (event) => event.kind === "流星群",
    );
    expect(quadrantids?.date).toBe("2027-01-04");
    expect(quadrantids?.note).toContain("15〜20個");
  });
});

describe("nextSkyEvent / daysUntil", () => {
  it("returns the same day's event on 2026-12-01 JST", () => {
    // 2026-12-01 03:00 UTC = 12:00 JST. Dec 1 itself has an event
    // (last quarter), so the next event is that same day's.
    const now = new Date("2026-12-01T03:00:00Z");
    expect(jstDateString(now)).toBe("2026-12-01");
    expect(nextSkyEvent(now)?.date).toBe("2026-12-01");
    expect(daysUntil(nextSkyEvent(now)!, now)).toBe(0);
  });

  it("counts down to the Geminids from Dec 10 JST", () => {
    const now = new Date("2026-12-09T15:00:00Z"); // Dec 10 00:00 JST
    const next = nextSkyEvent(now);
    expect(next?.id).toBe("2026-12-12-saturn-stationary");
    const geminids = SKY_EVENTS.find((event) => event.id.includes("geminids"))!;
    expect(daysUntil(geminids, now)).toBe(4);
  });

  it("keeps guiding the Geminids past midnight into the best hours", () => {
    // Dec 15 01:00 JST: NAOJ's best window (00:00-02:00 near Tokyo).
    const peak = new Date("2026-12-14T16:00:00Z");
    const geminids = SKY_EVENTS.find((event) => event.id.includes("geminids"))!;
    expect(isSkyEventPast(geminids, peak)).toBe(false);
    expect(nextSkyEvent(peak)?.id).toBe(geminids.id);
    // Dec 15 06:00 JST, after dawn: guidance has ended.
    const morning = new Date("2026-12-14T21:00:00Z");
    expect(isSkyEventPast(geminids, morning)).toBe(true);
    expect(nextSkyEvent(morning)?.date).toBe("2026-12-17");
  });

  it("keeps guiding Motosuko through New Year's Day to Jan 6", () => {
    const newYear = new Date("2027-01-01T00:00:00Z"); // Jan 1 09:00 JST
    expect(nextSkyEvent(newYear)?.id).toContain("motosuko");
    const after = new Date("2027-01-06T01:00:00Z"); // Jan 6 10:00 JST
    expect(nextSkyEvent(after)?.date).toBe("2027-01-08");
  });
});
