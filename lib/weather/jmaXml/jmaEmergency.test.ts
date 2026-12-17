import { describe, expect, it } from "vitest";
import {
  applyCommentary, applyTelegram, commentaryKindName, isEmergencyActive, levelOfKindName,
  parseTelegram, purgeCommentary, purgeExpired, targetAreas,
  tierFor, toEmergencyView,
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
    expect(rows[0]).toMatchObject({ category: "weather", area_code: "0720100", cancelled_at: null });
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
    const rain = view.items.find(item => item.category === "weather");
    const wave = view.items.find(item => item.category === "tsunami");
    expect(rain?.point).toEqual([37.75, 140.47]);
    expect(wave?.point).toBeNull();
    expect(rain?.headline).toContain("大雨特別警報を発表しました");
  });
});

// ---------------------------------------------------------------------------
// Case #431: capture expansion fixtures.
// The sediment fixtures are trimmed from real VXWW50 telegrams Saga
// issued on 2026-12-06 (issue, partial lift, full lift); the river
// release is a trimmed real VXKO54 (Fukuoka / Chikugo river, 2026-12-06).
// ---------------------------------------------------------------------------

const sedimentIssued = `<?xml version="1.0" encoding="UTF-8"?>
<Report xmlns="http://xml.kishou.go.jp/jmaxml1/">
<Control>
    <Title>土砂災害警戒情報</Title>
    <DateTime>2026-12-06T08:02:57Z</DateTime>
    <Status>通常</Status>
    <EditorialOffice>佐賀地方気象台</EditorialOffice>
    <PublishingOffice>佐賀地方気象台</PublishingOffice>
  </Control>
<Head xmlns="http://xml.kishou.go.jp/jmaxml1/informationBasis1/">
    <Title>佐賀県レベル４土砂災害危険警報</Title>
    <ReportDateTime>2026-12-06T17:02:00+09:00</ReportDateTime>
    <TargetDateTime>2026-12-06T17:02:00+09:00</TargetDateTime>
    <EventID>佐賀県土砂災害警戒情報</EventID>
    <InfoType>発表</InfoType>
    <Serial>4</Serial>
    <InfoKind>土砂災害警戒情報</InfoKind>
    <InfoKindVersion>1.0_0</InfoKindVersion>
    <Headline>
      <Text>＜レベル４土砂災害危険警報の補足情報＞
レベル４土砂災害危険警報が発表されている地域では、崖の近くや谷の出口など土砂災害警戒区域等にお住まいの方は、市町から発令される避難指示などの情報に留意し、少しでも安全な場所への速やかな避難を心がけてください。</Text>
      <Information type="土砂災害警戒情報">
        <Item>
          <Kind>
            <Name>警戒</Name>
            <Code>3</Code>
            <Condition>発表</Condition>
          </Kind>
          <Areas codeType="気象・地震・火山情報／市町村等">
            <Area>
              <Name>武雄市</Name>
              <Code>4120600</Code>
            </Area>
          </Areas>
        </Item>
        <Item>
          <Kind>
            <Name>警戒</Name>
            <Code>3</Code>
            <Condition>継続</Condition>
          </Kind>
          <Areas codeType="気象・地震・火山情報／市町村等">
            <Area>
              <Name>佐賀市</Name>
              <Code>4120100</Code>
            </Area>
            <Area>
              <Name>唐津市</Name>
              <Code>4120200</Code>
            </Area>
            <Area>
              <Name>鹿島市</Name>
              <Code>4120700</Code>
            </Area>
            <Area>
              <Name>嬉野市</Name>
              <Code>4120900</Code>
            </Area>
          </Areas>
        </Item>
      </Information>
    </Headline>
  </Head>
</Report>`;

const sedimentPartialLift = `<?xml version="1.0" encoding="UTF-8"?>
<Report xmlns="http://xml.kishou.go.jp/jmaxml1/">
<Control>
    <Title>土砂災害警戒情報</Title>
    <DateTime>2026-12-06T09:56:48Z</DateTime>
    <Status>通常</Status>
    <EditorialOffice>佐賀地方気象台</EditorialOffice>
    <PublishingOffice>佐賀地方気象台</PublishingOffice>
  </Control>
<Head xmlns="http://xml.kishou.go.jp/jmaxml1/informationBasis1/">
    <Title>佐賀県レベル４土砂災害危険警報</Title>
    <ReportDateTime>2026-12-06T18:56:00+09:00</ReportDateTime>
    <TargetDateTime>2026-12-06T18:56:00+09:00</TargetDateTime>
    <EventID>佐賀県土砂災害警戒情報</EventID>
    <InfoType>発表</InfoType>
    <Serial>6</Serial>
    <InfoKind>土砂災害警戒情報</InfoKind>
    <InfoKindVersion>1.0_0</InfoKindVersion>
    <Headline>
      <Text>＜レベル４土砂災害危険警報の補足情報＞
レベル４土砂災害危険警報が発表されている地域では、崖の近くや谷の出口など土砂災害警戒区域等にお住まいの方は、市町から発令される避難指示などの情報に留意し、少しでも安全な場所への速やかな避難を心がけてください。</Text>
      <Information type="土砂災害警戒情報">
        <Item>
          <Kind>
            <Name>警戒</Name>
            <Code>3</Code>
            <Condition>継続</Condition>
          </Kind>
          <Areas codeType="気象・地震・火山情報／市町村等">
            <Area>
              <Name>佐賀市</Name>
              <Code>4120100</Code>
            </Area>
            <Area>
              <Name>武雄市</Name>
              <Code>4120600</Code>
            </Area>
            <Area>
              <Name>鹿島市</Name>
              <Code>4120700</Code>
            </Area>
            <Area>
              <Name>嬉野市</Name>
              <Code>4120900</Code>
            </Area>
          </Areas>
        </Item>
        <Item>
          <Kind>
            <Name>解除</Name>
            <Code>1</Code>
            <Condition>解除</Condition>
          </Kind>
          <Areas codeType="気象・地震・火山情報／市町村等">
            <Area>
              <Name>唐津市</Name>
              <Code>4120200</Code>
            </Area>
            <Area>
              <Name>有田町</Name>
              <Code>4140100</Code>
            </Area>
          </Areas>
        </Item>
      </Information>
    </Headline>
  </Head>
</Report>`;

const sedimentLiftedAll = `<?xml version="1.0" encoding="UTF-8"?>
<Report xmlns="http://xml.kishou.go.jp/jmaxml1/">
<Control>
    <Title>土砂災害警戒情報</Title>
    <DateTime>2026-12-06T11:24:09Z</DateTime>
    <Status>通常</Status>
    <EditorialOffice>佐賀地方気象台</EditorialOffice>
    <PublishingOffice>佐賀地方気象台</PublishingOffice>
  </Control>
<Head xmlns="http://xml.kishou.go.jp/jmaxml1/informationBasis1/">
    <Title>佐賀県レベル４土砂災害危険警報</Title>
    <ReportDateTime>2026-12-06T20:23:00+09:00</ReportDateTime>
    <TargetDateTime>2026-12-06T20:23:00+09:00</TargetDateTime>
    <EventID>佐賀県土砂災害警戒情報</EventID>
    <InfoType>発表</InfoType>
    <Serial>7</Serial>
    <InfoKind>土砂災害警戒情報</InfoKind>
    <InfoKindVersion>1.0_0</InfoKindVersion>
    <Headline>
      <Text>＜全警戒解除＞
レベル４土砂災害危険警報を発表している地域はありません。</Text>
      <Information type="土砂災害警戒情報">
        <Item>
          <Kind>
            <Name>解除</Name>
            <Code>1</Code>
            <Condition>解除</Condition>
          </Kind>
          <Areas codeType="気象・地震・火山情報／市町村等">
            <Area>
              <Name>佐賀市</Name>
              <Code>4120100</Code>
            </Area>
            <Area>
              <Name>武雄市</Name>
              <Code>4120600</Code>
            </Area>
            <Area>
              <Name>鹿島市</Name>
              <Code>4120700</Code>
            </Area>
            <Area>
              <Name>嬉野市</Name>
              <Code>4120900</Code>
            </Area>
          </Areas>
        </Item>
      </Information>
    </Headline>
  </Head>
</Report>`;

const riverReleased = `<?xml version="1.0" encoding="UTF-8"?>
<Report xmlns="http://xml.kishou.go.jp/jmaxml1/">
<Control>
    <Title>指定河川洪水予報</Title>
    <DateTime>2026-12-06T15:32:33Z</DateTime>
    <Status>通常</Status>
    <EditorialOffice>福岡管区気象台</EditorialOffice>
    <PublishingOffice>筑後川河川事務所 福岡管区気象台</PublishingOffice>
  </Control>
<Head xmlns="http://xml.kishou.go.jp/jmaxml1/informationBasis1/">
    <Title>筑後川上中流部レベル２氾濫注意報解除</Title>
    <ReportDateTime>2026-12-07T00:20:20+09:00</ReportDateTime>
    <TargetDateTime>2026-12-07T00:20:20+09:00</TargetDateTime>
    <EventID>890906000104</EventID>
    <InfoType>発表</InfoType>
    <Serial>4</Serial>
    <InfoKind>指定河川洪水予報</InfoKind>
    <InfoKindVersion>1.1_1</InfoKindVersion>
    <Headline>
      <Text>筑後川上中流部では、氾濫注意水位を下回る</Text>
      <Information type="指定河川洪水予報（予報区域）">
        <Item>
          <Kind>
            <Name>レベル２氾濫注意報解除</Name>
            <Code>10</Code>
            <Condition>レベル２氾濫注意報解除</Condition>
          </Kind>
          <Areas codeType="指定河川洪水予報（予報区域）">
            <Area>
              <Name>筑後川上中流部</Name>
              <Code>890906000104</Code>
            </Area>
          </Areas>
        </Item>
      </Information>
      <Information type="指定河川洪水予報（河川）">
        <Item>
          <Kind>
            <Name>レベル２氾濫注意報解除</Name>
            <Code>10</Code>
            <Condition>レベル２氾濫注意報解除</Condition>
          </Kind>
          <Areas codeType="河川">
            <Area>
              <Name>筑後川</Name>
              <Code>8909060001</Code>
            </Area>
            <Area>
              <Name>庄手川</Name>
              <Code>8909060220</Code>
            </Area>
            <Area>
              <Name>玖珠川</Name>
              <Code>8909060223</Code>
            </Area>
          </Areas>
        </Item>
      </Information>
      <Information type="指定河川洪水予報（府県予報区等）">
        <Item>
          <Kind>
            <Name>レベル２氾濫注意報解除</Name>
            <Code>10</Code>
            <Condition>レベル２氾濫注意報解除</Condition>
          </Kind>
          <Areas codeType="気象情報／府県予報区・細分区域等">
            <Area>
              <Name>福岡県</Name>
              <Code>400000</Code>
            </Area>
            <Area>
              <Name>大分県</Name>
              <Code>440000</Code>
            </Area>
            <Area>
              <Name>佐賀県</Name>
              <Code>410000</Code>
            </Area>
          </Areas>
        </Item>
      </Information>
    </Headline>
  </Head>
</Report>`;

// The same Chikugo-river zone at warning level, in the real telegram's
// shape: only the kind name, the headline and the time differ. The
// kind name is the one current telegrams print (レベル３氾濫警報,
// confirmed against the production telegram store 2026-12-08).
const riverAlert = riverReleased
  .replaceAll("レベル２氾濫注意報解除", "レベル３氾濫警報")
  .replace("筑後川上中流部では、氾濫注意水位を下回る", "筑後川上中流部では、氾濫のおそれがあります");

// A weather telegram carrying warning kinds next to advisories, in the
// same shape as the real VPWW53 fixtures above.
const weatherWarnings = `<?xml version="1.0" encoding="UTF-8"?>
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
<Text>福島市に大雨警報・洪水警報を発表しました。</Text>
<Information type="気象警報・注意報（市町村等）">
<Item>
<Kind>
<Name>大雨警報</Name>
<Code>03</Code>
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
<Name>洪水警報</Name>
<Code>04</Code>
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
<Name>大雨注意報</Name>
<Code>10</Code>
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

const weatherWarningsDowngrade = weatherWarnings
  .replace("<Name>大雨警報</Name>", "<Name>大雨注意報</Name>")
  .replace("福島市に大雨警報・洪水警報を発表しました。", "福島市の大雨警報は解除されました。")
  .replace("2026-12-01T13:18:00+09:00", "2026-12-01T15:30:00+09:00");

describe("case #431: every warning kind", () => {
  it("takes every 警報 kind of a municipality as its own row and leaves 注意報 out", () => {
    const parsed = mustParse(weatherWarnings);
    expect(targetAreas(parsed)).toEqual([
      { areaCode: "0720100", areaName: "福島市", kindName: "大雨警報" },
      { areaCode: "0720100", areaName: "福島市", kindName: "洪水警報" },
    ]);
    let rows = applyTelegram([], parsed);
    expect(rows.filter(row => !row.cancelled_at)).toHaveLength(2);
    rows = applyTelegram(rows, mustParse(weatherWarningsDowngrade));
    const rain = rows.find(row => row.kind_name === "大雨警報");
    const flood = rows.find(row => row.kind_name === "洪水警報");
    expect(rain?.cancelled_at).toBe("2026-12-01T15:30:00+09:00");
    expect(flood?.cancelled_at).toBeNull();
  });

  it("follows a sediment alert through issue, partial lift and full lift (real Saga telegrams)", () => {
    const issued = mustParse(sedimentIssued);
    expect(issued.category).toBe("sediment");
    expect(issued.eventId).toBe("佐賀県土砂災害警戒情報");
    expect(targetAreas(issued).filter(target => !target.remove)).toHaveLength(5);
    let rows = applyTelegram([], issued);
    expect(rows.filter(row => !row.cancelled_at)).toHaveLength(5);
    // The state records the telegram's own current official name,
    // not the product name: the Head title prints
    // 佐賀県レベル４土砂災害危険警報.
    expect(rows.every(row => row.kind_name === "レベル４土砂災害危険警報")).toBe(true);
    rows = applyTelegram(rows, mustParse(sedimentPartialLift));
    const karatsu = rows.find(row => row.area_name === "唐津市");
    expect(karatsu?.cancelled_at).not.toBeNull();
    expect(rows.filter(row => !row.cancelled_at)).toHaveLength(4);
    rows = applyTelegram(rows, mustParse(sedimentLiftedAll));
    expect(rows.every(row => row.cancelled_at)).toBe(true);
  });

  it("raises a river-flood warning for its zone and clears it on the release telegram", () => {
    const alert = mustParse(riverAlert);
    expect(alert.category).toBe("river_flood");
    expect(targetAreas(alert)).toEqual([
      { areaCode: "890906000104", areaName: "筑後川上中流部", kindName: "レベル３氾濫警報" },
    ]);
    let rows = applyTelegram([], alert);
    expect(rows.filter(row => !row.cancelled_at)).toHaveLength(1);
    rows = applyTelegram(rows, mustParse(riverReleased));
    expect(rows.every(row => row.cancelled_at)).toBe(true);
  });

  it("splits the display into face (level 5), band (level 4) and layer (level 3)", () => {
    const pointFor = (code: string) => [33.3, 130.4] as [number, number];
    const at = Date.parse("2026-12-06T21:00:00+09:00");
    // Level 3 only (plain 警報 kinds + a 氾濫警戒情報 zone): items
    // exist, but neither the face nor the band wakes up.
    let rows = applyTelegram([], mustParse(weatherWarnings));
    rows = applyTelegram(rows, mustParse(riverAlert));
    const layerView = toEmergencyView(rows, at, pointFor);
    expect(layerView.active).toBe(true);
    expect(layerView.faceActive).toBe(false);
    expect(layerView.bandActive).toBe(false);
    expect(layerView.items.find(item => item.category === "weather")?.tier).toBe("layer");
    expect(layerView.items.find(item => item.category === "weather")?.point).toEqual([33.3, 130.4]);
    expect(layerView.items.find(item => item.category === "river_flood")?.point).toBeNull();
    // A sediment alert is level 4: the band wakes, the face stays calm.
    rows = applyTelegram(rows, mustParse(sedimentIssued));
    const bandView = toEmergencyView(rows, at, pointFor);
    expect(bandView.faceActive).toBe(false);
    expect(bandView.bandActive).toBe(true);
    expect(bandView.items.find(item => item.category === "sediment")?.tier).toBe("band");
    expect(bandView.items.find(item => item.category === "sediment")?.point).toEqual([33.3, 130.4]);
    // A river zone at レベル４氾濫危険警報 (level 4) is band tier as well.
    const riverDanger = riverAlert.replaceAll("レベル３氾濫警報", "レベル４氾濫危険警報");
    const dangerView = toEmergencyView(applyTelegram([], mustParse(riverDanger)), at, pointFor);
    expect(dangerView.faceActive).toBe(false);
    expect(dangerView.bandActive).toBe(true);
    // A level-5 river kind and 特別警報 take the face. (The level-5
    // river name follows the same levelled naming pattern; the tier
    // comes from the level prefix, not the name's tail.)
    const riverOccurred = riverAlert.replaceAll("レベル３氾濫警報", "レベル５氾濫発生警報");
    const occurredView = toEmergencyView(applyTelegram([], mustParse(riverOccurred)), at, pointFor);
    expect(occurredView.faceActive).toBe(true);
    const special = applyTelegram([], mustParse(weatherSpecial));
    const specialView = toEmergencyView(special, Date.parse("2026-12-01T14:05:00+09:00"), pointFor);
    expect(specialView.faceActive).toBe(true);
    expect(specialView.items[0].tier).toBe("face");
  });
});

// ---------------------------------------------------------------------------
// Case #447: 線状降水帯直前予測 fixtures — trimmed (Control + Head) from
// the real VPBS50 telegrams issued on 2026-12-06 for Fukuoka (07:19)
// and Kumamoto (17:28).
// ---------------------------------------------------------------------------

const senjoFukuoka = `<?xml version="1.0" encoding="UTF-8"?>
<Report xmlns="http://xml.kishou.go.jp/jmaxml1/">
<Control>
<Title>府県気象防災速報</Title>
<DateTime>2026-12-05T22:19:06Z</DateTime>
<Status>通常</Status>
<EditorialOffice>福岡管区気象台</EditorialOffice>
<PublishingOffice>気象庁</PublishingOffice>
</Control>
<Head xmlns="http://xml.kishou.go.jp/jmaxml1/informationBasis1/">
<Title>福岡県気象防災速報（線状降水帯直前予測）</Title>
<ReportDateTime>2026-12-06T07:19:00+09:00</ReportDateTime>
<EventID>YJPFK202612060719_202612060719</EventID>
<InfoType>発表</InfoType>
<InfoKind>気象解説情報</InfoKind>
<Headline>
<Text>福岡県福岡地方、北九州地方、筑豊地方、筑後地方では、今後３時間以内に線状降水帯が発生し、非常に激しい雨が同じ場所で降り続く可能性が高まっています。命に危険が及ぶ災害発生の危険度が急激に高まるおそれがあります。</Text>
<Information type="情報タグ">
<Item>
<Kind>
<Name>情報タグ</Name>
<Condition>線状降水帯直前</Condition>
</Kind>
<Areas codeType="気象情報／府県予報区・細分区域等">
<Area>
<Name>福岡地方</Name>
<Code>400010</Code>
</Area>
<Area>
<Name>北九州地方</Name>
<Code>400020</Code>
</Area>
<Area>
<Name>筑豊地方</Name>
<Code>400030</Code>
</Area>
<Area>
<Name>筑後地方</Name>
<Code>400040</Code>
</Area>
</Areas>
</Item>
</Information>
</Headline>
</Head>
</Report>`;

const senjoKumamoto = `<?xml version="1.0" encoding="UTF-8"?>
<Report xmlns="http://xml.kishou.go.jp/jmaxml1/">
<Control>
<Title>府県気象防災速報</Title>
<DateTime>2026-12-06T08:28:42Z</DateTime>
<Status>通常</Status>
<EditorialOffice>熊本地方気象台</EditorialOffice>
<PublishingOffice>気象庁</PublishingOffice>
</Control>
<Head xmlns="http://xml.kishou.go.jp/jmaxml1/informationBasis1/">
<Title>熊本県気象防災速報（線状降水帯直前予測）</Title>
<ReportDateTime>2026-12-06T17:28:00+09:00</ReportDateTime>
<EventID>YJPFD202612061728_202612061728</EventID>
<InfoType>発表</InfoType>
<InfoKind>気象解説情報</InfoKind>
<Headline>
<Text>熊本県阿蘇地方では、今後３時間以内に線状降水帯が発生し、非常に激しい雨が同じ場所で降り続く可能性が高まっています。命に危険が及ぶ災害発生の危険度が急激に高まるおそれがあります。</Text>
<Information type="情報タグ">
<Item>
<Kind>
<Name>情報タグ</Name>
<Condition>線状降水帯直前</Condition>
</Kind>
<Areas codeType="気象情報／府県予報区・細分区域等">
<Area>
<Name>阿蘇地方</Name>
<Code>430020</Code>
</Area>
</Areas>
</Item>
</Information>
</Headline>
</Head>
</Report>`;

describe("case #447: 線状降水帯直前予測", () => {
  it("parses a real VPBS50 telegram by its structured tag", () => {
    const parsed = mustParse(senjoFukuoka);
    expect(parsed.category).toBe("senjo_forecast");
    expect(parsed.items.map(item => item.areaCode)).toEqual(["400010", "400020", "400030", "400040"]);
    expect(parsed.items[0].areaName).toBe("福岡地方");
    const targets = targetAreas(parsed);
    expect(targets).toHaveLength(4);
    expect(targets[0].kindName).toBe("線状降水帯直前予測");
  });

  it("does not treat a 防災速報 without the senjo tag as a senjo forecast", () => {
    const other = senjoFukuoka
      .replaceAll("線状降水帯直前", "強風直前")
      .replace(/今後３時間以内に線状降水帯が発生し[^<]*/, "今後３時間以内に強い風が吹く可能性があります");
    const parsed = mustParse(other);
    expect(parsed.category).toBe("other");
    expect(applyTelegram([], parsed)).toEqual([]);
  });

  it("rides the band tier and lapses three hours after the latest telegram", () => {
    let rows = applyTelegram([], mustParse(senjoFukuoka));
    rows = applyTelegram(rows, mustParse(senjoKumamoto));
    expect(rows).toHaveLength(5);
    expect(rows.every(row => row.category === "senjo_forecast")).toBe(true);
    const issuedMs = Date.parse("2026-12-06T07:19:00+09:00");
    const view = toEmergencyView(rows, issuedMs + 60_000, () => null);
    expect(view.bandActive).toBe(true);
    expect(view.faceActive).toBe(false);
    const fukuoka = view.items.find(item => item.areaCode === "400010");
    expect(fukuoka?.tier).toBe("band");
    expect(fukuoka?.kindName).toBe("線状降水帯直前予測");
    expect(fukuoka?.point).toBeNull();
    // Fukuoka's forecast lapses 3h after its telegram; Kumamoto's
    // (issued 17:28) is still live then.
    const laterMs = Date.parse("2026-12-06T10:20:00+09:00");
    const remaining = purgeExpired(rows, laterMs);
    expect(remaining.map(row => row.area_code)).toEqual(["430020"]);
  });

  it("a re-issue refreshes the lapse deadline", () => {
    let rows = applyTelegram([], mustParse(senjoKumamoto));
    const reissue = senjoKumamoto.replaceAll("2026-12-06T17:28:00+09:00", "2026-12-06T18:28:00+09:00");
    rows = applyTelegram(rows, mustParse(reissue));
    expect(rows).toHaveLength(1);
    expect(rows[0].report_datetime).toBe("2026-12-06T18:28:00+09:00");
    expect(rows[0].first_report_datetime).toBe("2026-12-06T17:28:00+09:00");
    expect(purgeExpired(rows, Date.parse("2026-12-06T21:27:00+09:00"))).toHaveLength(1);
    expect(purgeExpired(rows, Date.parse("2026-12-06T21:29:00+09:00"))).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Case #474: 気象防災速報（短時間大雪）fixture — no real snow-flash
// telegram has been captured yet, so this fixture is built from the
// real VPFJ50 structure captured by the trap on 2026-12-08 (a Tokyo
// 気象解説情報： Control 府県気象情報, InfoKind 同一現象用平文情報,
// Headline carrying text only) with the Head title in the subject
// shape the JMA documents for this product — the same shape the
// real VPBS50 telegrams use ("福岡県気象防災速報（線状降水帯
// 直前予測）", captured 2026-12-06). The headline wording follows
// the product's documented content (snowfall observed over the past
// hours, warning-level snow continuing, traffic-disruption risk).
// The identification key is to be confirmed against the first real
// issuance captured by the trap.
// ---------------------------------------------------------------------------

const snowFlashNiigata = `<?xml version="1.0" encoding="UTF-8"?>
<Report xmlns="http://xml.kishou.go.jp/jmaxml1/">
<Control>
<Title>府県気象情報</Title>
<DateTime>2027-01-15T08:05:12Z</DateTime>
<Status>通常</Status>
<EditorialOffice>新潟地方気象台</EditorialOffice>
<PublishingOffice>気象庁</PublishingOffice>
</Control>
<Head xmlns="http://xml.kishou.go.jp/jmaxml1/informationBasis1/">
<Title>新潟県気象防災速報（短時間大雪）</Title>
<ReportDateTime>2027-01-15T17:05:00+09:00</ReportDateTime>
<TargetDateTime>2027-01-15T17:05:00+09:00</TargetDateTime>
<EventID>FJPNG270001</EventID>
<InfoType>発表</InfoType>
<Serial>1</Serial>
<InfoKind>同一現象用平文情報</InfoKind>
<InfoKindVersion>1.0_0</InfoKindVersion>
<Headline>
<Text>新潟県では、１５日１７時までの３時間に、山沿いを中心に多いところで２５センチの雪が降りました。１６日未明にかけて山沿いを中心に大雪となる見込みです。短時間の大雪により、著しい交通障害が発生するおそれが高まっています。</Text>
</Headline>
</Head>
</Report>`;

describe("case #474: 気象防災速報（短時間大雪）", () => {
  it("parses a VPFJ50 snow flash by its Head title, at prefecture granularity", () => {
    const parsed = mustParse(snowFlashNiigata);
    expect(parsed.category).toBe("snow_flash");
    expect(parsed.items).toEqual([
      { areaCode: "15", areaName: "新潟県", kindNames: ["気象防災速報（短時間大雪）"] },
    ]);
    expect(targetAreas(parsed)).toEqual([
      { areaCode: "15", areaName: "新潟県", kindName: "気象防災速報（短時間大雪）" },
    ]);
  });

  it("does not treat another 気象防災速報 subject as a snow flash", () => {
    const other = snowFlashNiigata.replaceAll("短時間大雪", "線状降水帯発生情報");
    const parsed = mustParse(other);
    expect(parsed.category).toBe("other");
    expect(applyTelegram([], parsed)).toEqual([]);
  });

  it("folds nothing when the title names no prefecture", () => {
    const noPrefecture = snowFlashNiigata.replace("新潟県気象防災速報", "気象防災速報");
    const parsed = mustParse(noPrefecture);
    expect(parsed.category).toBe("snow_flash");
    expect(parsed.items).toEqual([]);
    expect(applyTelegram([], parsed)).toEqual([]);
  });

  it("rides the band tier and lapses six hours after the latest telegram", () => {
    const rows = applyTelegram([], mustParse(snowFlashNiigata));
    expect(rows).toHaveLength(1);
    expect(rows[0].category).toBe("snow_flash");
    const issuedMs = Date.parse("2027-01-15T17:05:00+09:00");
    const view = toEmergencyView(rows, issuedMs + 60_000, () => null);
    expect(view.bandActive).toBe(true);
    expect(view.faceActive).toBe(false);
    expect(view.items[0].tier).toBe("band");
    expect(view.items[0].kindName).toBe("気象防災速報（短時間大雪）");
    expect(view.items[0].areaName).toBe("新潟県");
    expect(view.items[0].point).toBeNull();
    expect(purgeExpired(rows, issuedMs + 5 * 3_600_000 + 59 * 60_000)).toHaveLength(1);
    expect(purgeExpired(rows, issuedMs + 6 * 3_600_000 + 60_000)).toEqual([]);
  });

  it("a numbered follow-up refreshes the row and its lapse deadline", () => {
    let rows = applyTelegram([], mustParse(snowFlashNiigata));
    const followUp = snowFlashNiigata
      .replaceAll("2027-01-15T17:05:00+09:00", "2027-01-15T20:05:00+09:00")
      .replace("<Serial>1</Serial>", "<Serial>2</Serial>");
    rows = applyTelegram(rows, mustParse(followUp));
    expect(rows).toHaveLength(1);
    expect(rows[0].report_datetime).toBe("2027-01-15T20:05:00+09:00");
    expect(rows[0].first_report_datetime).toBe("2027-01-15T17:05:00+09:00");
    expect(purgeExpired(rows, Date.parse("2027-01-16T02:04:00+09:00"))).toHaveLength(1);
    expect(purgeExpired(rows, Date.parse("2027-01-16T02:06:00+09:00"))).toEqual([]);
  });

  it("a cancellation lifts the event's rows", () => {
    let rows = applyTelegram([], mustParse(snowFlashNiigata));
    const cancel = snowFlashNiigata
      .replace("<InfoType>発表</InfoType>", "<InfoType>取消</InfoType>")
      .replaceAll("2027-01-15T17:05:00+09:00", "2027-01-15T18:05:00+09:00");
    rows = applyTelegram(rows, mustParse(cancel));
    expect(rows).toHaveLength(1);
    expect(rows[0].cancelled_at).toBe("2027-01-15T18:05:00+09:00");
  });
});

// ---------------------------------------------------------------------------
// The 2026 levelled kind names: the level prefix the telegrams print
// decides capture and tier (owner decision 2026-12-08: names unify
// to the current official ones; LIVE JAPAN shows level 4, Emergency
// Mode shows level 5).
// ---------------------------------------------------------------------------

describe("levelled kind names (2026 revision)", () => {
  it("reads the level out of a kind name, full- or half-width", () => {
    expect(levelOfKindName("レベル４大雨危険警報")).toBe(4);
    expect(levelOfKindName("レベル3氾濫警報")).toBe(3);
    expect(levelOfKindName("レベル５大雨特別警報")).toBe(5);
    expect(levelOfKindName("大雨警報")).toBeNull();
    expect(levelOfKindName("土砂災害警戒情報")).toBeNull();
  });

  it("tiers the new warning kinds by their level prefix", () => {
    expect(tierFor("weather", "レベル４大雨危険警報")).toBe("band");
    expect(tierFor("weather", "レベル４高潮危険警報")).toBe("band");
    expect(tierFor("weather", "レベル３大雨警報")).toBe("layer");
    expect(tierFor("weather", "レベル３土砂災害警報")).toBe("layer");
    expect(tierFor("weather", "レベル５大雨特別警報")).toBe("face");
    expect(tierFor("river_flood", "レベル３氾濫警報")).toBe("layer");
    expect(tierFor("river_flood", "レベル４氾濫危険警報")).toBe("band");
    expect(tierFor("river_flood", "レベル５氾濫発生警報")).toBe("face");
    expect(tierFor("sediment", "レベル４土砂災害危険警報")).toBe("band");
    // Unprefixed names keep the pre-revision rules.
    expect(tierFor("weather", "大雨警報")).toBe("layer");
    expect(tierFor("sediment", "土砂災害警戒情報")).toBe("band");
  });

  it("captures a レベル４大雨危険警報 as a band-tier weather row", () => {
    const heavy = weatherWarnings.replace("<Name>大雨警報</Name>", "<Name>レベル４大雨危険警報</Name>");
    const parsed = mustParse(heavy);
    expect(targetAreas(parsed)).toContainEqual(
      { areaCode: "0720100", areaName: "福島市", kindName: "レベル４大雨危険警報" },
    );
    const view = toEmergencyView(
      applyTelegram([], parsed), Date.parse("2026-12-01T13:30:00+09:00"), () => [37.7, 140.4],
    );
    expect(view.bandActive).toBe(true);
    expect(view.faceActive).toBe(false);
    expect(view.items.find(item => item.kindName === "レベル４大雨危険警報")?.tier).toBe("band");
  });

  it("clears a river zone downgraded to レベル２氾濫注意報", () => {
    let rows = applyTelegram([], mustParse(riverAlert));
    expect(rows.filter(row => !row.cancelled_at)).toHaveLength(1);
    const downgrade = riverAlert.replaceAll("レベル３氾濫警報", "レベル２氾濫注意報");
    rows = applyTelegram(rows, mustParse(downgrade));
    expect(rows.every(row => row.cancelled_at)).toBe(true);
  });
});

// Case #478: 気象解説情報 fixture — the real VPFJ50 telegram issued
// by 青森地方気象台 on 2026-12-18 05:41 JST (body trimmed).
const commentaryAomori = `<?xml version="1.0" encoding="UTF-8"?>
<Report xmlns="http://xml.kishou.go.jp/jmaxml1/">
<Control>
<Title>府県気象情報</Title>
<DateTime>2026-12-17T20:41:17Z</DateTime>
<Status>通常</Status>
<EditorialOffice>青森地方気象台</EditorialOffice>
<PublishingOffice>青森地方気象台</PublishingOffice>
</Control>
<Head xmlns="http://xml.kishou.go.jp/jmaxml1/informationBasis1/">
<Title>青森県気象解説情報（落雷・突風・降ひょう）</Title>
<ReportDateTime>2026-12-18T05:41:00+09:00</ReportDateTime>
<TargetDateTime>2026-12-18T05:41:00+09:00</TargetDateTime>
<EventID>FJPDA260031</EventID>
<InfoType>発表</InfoType>
<Serial>3</Serial>
<InfoKind>同一現象用平文情報</InfoKind>
<InfoKindVersion>1.0_0</InfoKindVersion>
<Headline>
<Text>青森県では、１８日昼前にかけて、大気の状態が非常に不安定となる見込みです。竜巻などの激しい突風や落雷、降ひょうに注意してください。</Text>
</Headline>
</Head>
<Body xmlns="http://xml.kishou.go.jp/jmaxml1/body/meteorology1/">
<Notice/>
<Comment>
<Text type="本文">［気象概況］
本州付近は西高東低の気圧配置となり、大気の状態が非常に不安定となる見込みです。

［防災事項］
青森県では、１８日昼前にかけて、竜巻などの激しい突風や落雷、降ひょうに注意してください。</Text>
</Comment>
</Body>
</Report>`;

describe("気象解説情報 (case #478)", () => {
  it("parses a VPFJ50 commentary by its Head title, body verbatim", () => {
    const parsed = mustParse(commentaryAomori);
    expect(parsed.category).toBe("weather_commentary");
    expect(parsed.publishingOffice).toBe("青森地方気象台");
    expect(parsed.items).toEqual([
      { areaCode: "02", areaName: "青森県", kindNames: ["気象解説情報（落雷・突風・降ひょう）"] },
    ]);
    expect(parsed.bodyText).toContain("［気象概況］");
    expect(commentaryKindName(parsed.headTitle)).toBe("気象解説情報（落雷・突風・降ひょう）");
  });

  it("never enters the warning state", () => {
    expect(applyTelegram([], mustParse(commentaryAomori))).toEqual([]);
  });

  it("folds into commentary rows, newer replaces older, lapses after 12h", () => {
    let rows = applyCommentary([], mustParse(commentaryAomori));
    expect(rows).toHaveLength(1);
    expect(rows[0].headline_text).toContain("大気の状態が非常に不安定");
    const older = commentaryAomori.replaceAll("2026-12-18T05:41:00+09:00", "2026-12-18T04:41:00+09:00");
    rows = applyCommentary(rows, mustParse(older));
    expect(rows[0].report_datetime).toBe("2026-12-18T05:41:00+09:00");
    const newer = commentaryAomori.replaceAll("2026-12-18T05:41:00+09:00", "2026-12-18T11:41:00+09:00");
    rows = applyCommentary(rows, mustParse(newer));
    expect(rows).toHaveLength(1);
    expect(rows[0].report_datetime).toBe("2026-12-18T11:41:00+09:00");
    expect(purgeCommentary(rows, Date.parse("2026-12-18T23:40:00+09:00"))).toHaveLength(1);
    expect(purgeCommentary(rows, Date.parse("2026-12-18T23:42:00+09:00"))).toHaveLength(0);
  });
});
