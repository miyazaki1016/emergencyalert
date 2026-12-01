import { describe, expect, it } from "vitest";
import {
  applyTelegram, isEmergencyActive, parseTelegram, purgeExpired, targetAreas, toEmergencyView,
  type EmergencyRow,
} from "./jmaEmergency";

// Trimmed from a real VPWW53 telegram (Fukushima, 2026-12-01): structure
// preserved, municipality items reduced to two, advisories only.
const weatherAdvisory = `<?xml version="1.0" encoding="UTF-8"?>
<Report xmlns="http://xml.kishou.go.jp/jmaxml1/">
<Control>
<Title>気象特別警報・警報・注意報</Title>
<DateTime>2026-12-01T04:18:19Z</DateTime>
<Status>通常</Status>
<EditorialOffice>福島地方気象台</EditorialOffice>
<PublishingOffice>福島地方気象台</PublishingOffice>
</Control>
<Head xmlns="http://xml.kishou.go.jp/jmaxml1/informationBasis1/">
<Title>福島県気象警報・注意報</Title>
<ReportDateTime>2026-12-01T13:18:00+09:00</ReportDateTime>
<TargetDateTime>2026-12-01T13:18:00+09:00</TargetDateTime>
<EventID/>
<InfoType>発表</InfoType>
<Serial/>
<InfoKind>気象警報・注意報</InfoKind>
<InfoKindVersion>1.1_2</InfoKindVersion>
<Headline>
<Text>中通り、浜通りでは、強風に注意してください。</Text>
<Information type="気象警報・注意報（市町村等）">
<Item>
<Kind>
<Name>強風注意報</Name>
<Code>15</Code>
</Kind>
<Areas codeType="気象・地震・火山情報／市町村等">
<Area>
<Name>福島市</Name>
<Code>0720100</Code>
</Area>
</Areas>
</Item>
<Item>
<Kind>
<Name>雷注意報</Name>
<Code>14</Code>
</Kind>
<Areas codeType="気象・地震・火山情報／市町村等">
<Area>
<Name>郡山市</Name>
<Code>0720300</Code>
</Area>
</Areas>
</Item>
</Information>
</Headline>
</Head>
</Report>`;

const weatherSpecial = weatherAdvisory
  .replace("中通り、浜通りでは、強風に注意してください。", "福島市に大雨特別警報を発表しました。")
  .replace("<Name>強風注意報</Name>", "<Name>大雨特別警報</Name>")
  .replace("2026-12-01T13:18:00+09:00", "2026-12-01T14:00:00+09:00");

const weatherSpecialLifted = weatherAdvisory
  .replace("中通り、浜通りでは、強風に注意してください。", "福島市の大雨特別警報は解除されました。")
  .replace("2026-12-01T13:18:00+09:00", "2026-12-01T16:00:00+09:00");

const weatherCancel = weatherSpecial
  .replace("<InfoType>発表</InfoType>", "<InfoType>取消</InfoType>")
  .replace("2026-12-01T14:00:00+09:00", "2026-12-01T15:00:00+09:00");

// Synthetic tsunami telegram in the documented JMA XML shape.
const tsunamiWarning = `<?xml version="1.0" encoding="UTF-8"?>
<Report xmlns="http://xml.kishou.go.jp/jmaxml1/">
<Control>
<Title>津波警報・注意報・予報a</Title>
<DateTime>2026-12-01T00:00:00Z</DateTime>
<Status>通常</Status>
<EditorialOffice>気象庁本庁</EditorialOffice>
<PublishingOffice>気象庁</PublishingOffice>
</Control>
<Head xmlns="http://xml.kishou.go.jp/jmaxml1/informationBasis1/">
<Title>津波警報・注意報・予報</Title>
<ReportDateTime>2026-12-01T09:00:00+09:00</ReportDateTime>
<TargetDateTime>2026-12-01T09:00:00+09:00</TargetDateTime>
<EventID>20261201090000</EventID>
<InfoType>発表</InfoType>
<Serial>1</Serial>
<InfoKind>津波警報・注意報・予報</InfoKind>
<InfoKindVersion>1.0_1</InfoKindVersion>
<Headline>
<Text>津波警報を発表しました。</Text>
<Information type="津波予報区">
<Item>
<Kind>
<Name>大津波警報</Name>
<Code>52</Code>
</Kind>
<Areas codeType="津波予報区">
<Area>
<Name>三陸沿岸</Name>
<Code>201</Code>
</Area>
</Areas>
</Item>
<Item>
<Kind>
<Name>津波警報</Name>
<Code>51</Code>
</Kind>
<Areas codeType="津波予報区">
<Area>
<Name>千葉県沿岸</Name>
<Code>321</Code>
</Area>
</Areas>
</Item>
<Item>
<Kind>
<Name>津波注意報</Name>
<Code>50</Code>
</Kind>
<Areas codeType="津波予報区">
<Area>
<Name>東京湾内湾</Name>
<Code>322</Code>
</Area>
</Areas>
</Item>
</Information>
</Headline>
</Head>
</Report>`;

const tsunamiDowngraded = tsunamiWarning
  .replace("<Name>大津波警報</Name>", "<Name>津波警報</Name>")
  .replace("<InfoType>発表</InfoType>", "<InfoType>訂正</InfoType>")
  .replace("2026-12-01T09:00:00+09:00", "2026-12-01T10:00:00+09:00");

const tsunamiForecastOnly = tsunamiWarning
  .replace("<Name>大津波警報</Name>", "<Name>津波予報</Name>")
  .replace("<Name>津波警報</Name>", "<Name>津波予報</Name>")
  .replace("<Name>津波注意報</Name>", "<Name>津波予報</Name>")
  .replace("2026-12-01T09:00:00+09:00", "2026-12-01T12:00:00+09:00");

const mustParse = (xml: string) => {
  const parsed = parseTelegram(xml);
  if (!parsed) throw new Error("fixture did not parse");
  return parsed;
};

describe("parseTelegram", () => {
  it("reads a real-shaped weather telegram and finds no Phase 1 target in advisories", () => {
    const parsed = mustParse(weatherAdvisory);
    expect(parsed.category).toBe("weather_warning");
    expect(parsed.infoType).toBe("発表");
    expect(parsed.publishingOffice).toBe("福島地方気象台");
    expect(parsed.headlineText).toContain("強風に注意");
    expect(parsed.items.map(item => item.areaCode)).toEqual(["0720100", "0720300"]);
    expect(targetAreas(parsed)).toEqual([]);
  });

  it("extracts the special-warning municipality by kind name", () => {
    const parsed = mustParse(weatherSpecial);
    expect(targetAreas(parsed)).toEqual([
      { areaCode: "0720100", areaName: "福島市", kindName: "大雨特別警報" },
    ]);
  });

  it("extracts tsunami warning zones and leaves advisories out", () => {
    const parsed = mustParse(tsunamiWarning);
    expect(parsed.category).toBe("tsunami");
    expect(parsed.eventId).toBe("20261201090000");
    expect(targetAreas(parsed)).toEqual([
      { areaCode: "201", areaName: "三陸沿岸", kindName: "大津波警報" },
      { areaCode: "321", areaName: "千葉県沿岸", kindName: "津波警報" },
    ]);
  });

  it("returns null for a document without the Report structure", () => {
    expect(parseTelegram("<html><body>not a telegram</body></html>")).toBeNull();
  });
});

describe("applyTelegram", () => {
  it("raises, then clears, a heavy-rain special warning as the office's set changes", () => {
    let rows: EmergencyRow[] = [];
    rows = applyTelegram(rows, mustParse(weatherSpecial));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ category: "heavy_rain_special", area_code: "0720100", cancelled_at: null });
    // The next issue lists the municipality without the special kind.
    rows = applyTelegram(rows, mustParse(weatherSpecialLifted));
    expect(rows).toHaveLength(1);
    expect(rows[0].cancelled_at).toBe("2026-12-01T16:00:00+09:00");
  });

  it("cancels on an explicit cancellation telegram", () => {
    let rows = applyTelegram([], mustParse(weatherSpecial));
    rows = applyTelegram(rows, mustParse(weatherCancel));
    expect(rows[0].cancelled_at).toBe("2026-12-01T15:00:00+09:00");
  });

  it("does not touch another office's rows when one office clears", () => {
    const otherOffice = weatherSpecial
      .replaceAll("福島地方気象台", "仙台管区気象台")
      .replace("<Name>福島市</Name>", "<Name>仙台市</Name>")
      .replace("<Code>0720100</Code>", "<Code>0410100</Code>");
    let rows = applyTelegram([], mustParse(weatherSpecial));
    rows = applyTelegram(rows, mustParse(otherOffice));
    expect(rows.filter(row => !row.cancelled_at)).toHaveLength(2);
    rows = applyTelegram(rows, mustParse(weatherSpecialLifted));
    const active = rows.filter(row => !row.cancelled_at);
    expect(active).toHaveLength(1);
    expect(active[0].area_code).toBe("0410100");
  });

  it("replaces a tsunami event's zone set on correction and clears it on a forecast-only telegram", () => {
    let rows = applyTelegram([], mustParse(tsunamiWarning));
    expect(rows.filter(row => !row.cancelled_at)).toHaveLength(2);
    rows = applyTelegram(rows, mustParse(tsunamiDowngraded));
    const major = rows.find(row => row.area_code === "201");
    expect(major?.kind_name).toBe("津波警報");
    expect(major?.cancelled_at).toBeNull();
    rows = applyTelegram(rows, mustParse(tsunamiForecastOnly));
    expect(rows.every(row => row.cancelled_at)).toBe(true);
  });
});

describe("hold and view", () => {
  it("keeps the emergency face for ten minutes after cancellation, then releases it", () => {
    let rows = applyTelegram([], mustParse(tsunamiWarning));
    rows = applyTelegram(rows, mustParse(tsunamiForecastOnly));
    const cancelledMs = Date.parse("2026-12-01T12:00:00+09:00");
    expect(isEmergencyActive(rows, cancelledMs + 9 * 60_000)).toBe(true);
    expect(isEmergencyActive(rows, cancelledMs + 11 * 60_000)).toBe(false);
    expect(purgeExpired(rows, cancelledMs + 11 * 60_000)).toEqual([]);
  });

  it("shapes the view with municipality points and no point for tsunami zones", () => {
    let rows = applyTelegram([], mustParse(weatherSpecial));
    rows = applyTelegram(rows, mustParse(tsunamiWarning));
    const view = toEmergencyView(rows, Date.parse("2026-12-01T14:05:00+09:00"),
      code => (code === "07201" ? [37.75, 140.47] : null));
    expect(view.active).toBe(true);
    const rain = view.items.find(item => item.category === "heavy_rain_special");
    const wave = view.items.find(item => item.category === "tsunami");
    expect(rain?.point).toEqual([37.75, 140.47]);
    expect(wave?.point).toBeNull();
    expect(rain?.headline).toContain("大雨特別警報を発表しました");
  });
});
