import { describe, expect, it } from "vitest";
import {
  buildMessage,
  itemKey,
  matchesTarget,
  planNotifications,
  tierFor,
  type EmergencyItem,
  type NotifyTarget,
} from "../supabase/functions/emergency-notify/logic";

const item = (partial: Partial<EmergencyItem>): EmergencyItem => ({
  category: "sediment",
  areaCode: "4620100",
  areaName: "鹿児島市",
  kindName: "土砂災害警戒情報",
  firstReportDatetime: "2026-12-07T10:29:00+09:00",
  ...partial,
});

const target = (partial: Partial<NotifyTarget>): NotifyTarget => ({
  id: "t1",
  ownerId: "o1",
  label: "鹿児島",
  municipalityCode: "46201",
  ...partial,
});

describe("tierFor mirrors the display tiers", () => {
  it("classifies face, band and layer like lib tierFor", () => {
    expect(tierFor("tsunami", "津波警報")).toBe("face");
    expect(tierFor("weather", "大雨特別警報")).toBe("face");
    expect(tierFor("river_flood", "レベル５氾濫発生情報")).toBe("face");
    expect(tierFor("sediment", "土砂災害警戒情報")).toBe("band");
    expect(tierFor("river_flood", "レベル４氾濫危険情報")).toBe("band");
    expect(tierFor("senjo_forecast", "線状降水帯直前予測")).toBe("band");
    expect(tierFor("snow_flash", "気象防災速報（短時間大雪）")).toBe("band");
    expect(tierFor("weather", "大雨警報")).toBe("layer");
    expect(tierFor("river_flood", "レベル３氾濫警戒情報")).toBe("layer");
  });
});

describe("matchesTarget (v1 rules)", () => {
  it("matches sediment and weather by municipality", () => {
    expect(matchesTarget(item({}), "46201")).toBe(true);
    expect(matchesTarget(item({}), "13108")).toBe(false);
    expect(matchesTarget(item({ category: "weather", areaCode: "1310800", kindName: "大雨警報" }), "13108")).toBe(true);
  });

  it("matches senjo forecasts by prefecture only", () => {
    const senjo = item({ category: "senjo_forecast", areaCode: "430020", areaName: "阿蘇地方", kindName: "線状降水帯直前予測" });
    expect(matchesTarget(senjo, "43201")).toBe(true); // 熊本市, same prefecture
    expect(matchesTarget(senjo, "40130")).toBe(false); // 福岡市, different prefecture
  });

  it("never matches river or tsunami items in v1, nor unknown locations", () => {
    expect(matchesTarget(item({ category: "river_flood", areaCode: "8909060001", kindName: "レベル４氾濫危険情報" }), "46201")).toBe(false);
    expect(matchesTarget(item({ category: "tsunami", areaCode: "570000", kindName: "津波警報" }), "46201")).toBe(false);
    expect(matchesTarget(item({}), null)).toBe(false);
  });

  it("never matches snow-flash items until the Phase 2 hookup (case #474)", () => {
    const snow = item({ category: "snow_flash", areaCode: "15", areaName: "新潟県", kindName: "気象防災速報（短時間大雪）" });
    expect(matchesTarget(snow, "15201")).toBe(false); // 新潟市, same prefecture — still no match in Phase 1
  });
});

describe("planNotifications", () => {
  it("sends a new band item once to the matching target, with verbatim wording", () => {
    const plan = planNotifications([item({})], new Set(), [target({})]);
    expect(plan.sends).toHaveLength(1);
    expect(plan.sends[0].title).toBe("⚠️ 土砂災害警戒情報");
    expect(plan.sends[0].body).toBe("鹿児島市に土砂災害警戒情報が発表されました");
    expect(plan.ledgerUpserts).toHaveLength(1);
    expect(plan.ledgerDeletes).toEqual([]);
  });

  it("uses the face marker for level 5", () => {
    const special = item({ category: "weather", areaCode: "4620100", areaName: "鹿児島市", kindName: "大雨特別警報" });
    const plan = planNotifications([special], new Set(), [target({})]);
    expect(plan.sends[0].title).toBe("🚨 大雨特別警報");
  });

  it("does not re-send an item already in the ledger (updates stay silent)", () => {
    const existing = item({});
    const plan = planNotifications([existing], new Set([itemKey(existing)]), [target({})]);
    expect(plan.sends).toEqual([]);
    expect(plan.ledgerUpserts).toEqual([]);
    expect(plan.ledgerDeletes).toEqual([]);
  });

  it("never sends layer items, and records new items even with no matching target", () => {
    const warning = item({ category: "weather", areaCode: "4620100", kindName: "大雨警報" });
    expect(planNotifications([warning], new Set(), [target({})]).sends).toEqual([]);
    const plan = planNotifications([item({})], new Set(), [target({ municipalityCode: "13108" })]);
    expect(plan.sends).toEqual([]);
    expect(plan.ledgerUpserts).toHaveLength(1);
  });

  it("deletes ledger rows whose item left the current state, so a new occurrence can notify again", () => {
    const gone = item({ areaCode: "1310800", areaName: "江東区" });
    const plan = planNotifications([], new Set([itemKey(gone)]), [target({})]);
    expect(plan.ledgerDeletes).toEqual([itemKey(gone)]);
  });

  it("treats an escalation (kind change) as a new item", () => {
    const watch = item({ category: "river_flood", areaCode: "8909060001", areaName: "筑後川", kindName: "レベル４氾濫危険情報" });
    const occurred = item({ category: "river_flood", areaCode: "8909060001", areaName: "筑後川", kindName: "レベル５氾濫発生情報" });
    const plan = planNotifications([occurred], new Set([itemKey(watch)]), [target({})]);
    expect(plan.ledgerUpserts.map(u => u.itemKey)).toEqual([itemKey(occurred)]);
    expect(plan.ledgerDeletes).toEqual([itemKey(watch)]);
  });

  it("shows a snow flash on the band but sends nothing in Phase 1 (case #474)", () => {
    const snow = item({ category: "snow_flash", areaCode: "15", areaName: "新潟県", kindName: "気象防災速報（短時間大雪）" });
    const niigataTarget = target({ municipalityCode: "15201" });
    const plan = planNotifications([snow], new Set(), [niigataTarget]);
    expect(plan.sends).toEqual([]);
    // Like river_flood, the band item is still recorded in the ledger.
    expect(plan.ledgerUpserts).toHaveLength(1);
    expect(plan.ledgerUpserts[0].tier).toBe("band");
  });
});

describe("buildMessage", () => {
  it("keeps the official names verbatim", () => {
    const message = buildMessage(item({}), "band");
    expect(message.title).toContain("土砂災害警戒情報");
    expect(message.body).toBe("鹿児島市に土砂災害警戒情報が発表されました");
  });
});
