// Sky-event seed data for the /sky layer top (case #405). Most events are
// hand-checked against NAOJ "ほしぞら情報" monthly pages — the service
// creates no data: names, dates, times and moonlight notes are the
// source's published values, carried with their source link. "絶景"
// entries are scenic events announced by their organizer or municipality;
// each carries its own official source in sourceLabel. Update by editing
// this table when a new NAOJ month is published (design memo §3/§8:
// ~30-40 events a year, no automatic scraping).

export type SkyEventKind = "流星群" | "月" | "惑星" | "季節" | "絶景";

export interface SkyEvent {
  id: string;
  name: string;
  kind: SkyEventKind;
  /** JST calendar day, "YYYY-MM-DD". */
  date: string;
  /** NAOJ's time wording for the day, when it gives one (JST). */
  timeLabel?: string;
  /** What to expect, in NAOJ's terms (rate, moonlight, visibility). */
  note: string;
  /** Page the entry was checked against (NAOJ or the event's official page). */
  sourceUrl: string;
  /** Display name of the source, for non-NAOJ entries (e.g. an organizer's
   * official page). NAOJ entries omit it and show the NAOJ label. */
  sourceLabel?: string;
  /** Sakidori's own event page, when one exists. */
  pagePath?: string;
  /** When guidance for this event ends (ISO 8601 with +09:00), when that
   * differs from the calendar day: a meteor shower whose best hours run
   * past midnight, or a scenic event spanning several days. The calendar
   * still lists the event on `date`; "next event" and past-greying follow
   * this instant instead. Omitted = the end of `date` in JST. */
  guideUntil?: string;
}

const NAOJ_2026_12 = "https://www.nao.ac.jp/astro/sky/2026/12.html";
const NAOJ_2026_12_GEMINIDS =
  "https://www.nao.ac.jp/astro/sky/2026/12-topics02.html";
const NAOJ_2027_01 = "https://www.nao.ac.jp/astro/sky/2027/01.html";
const MOTOSUKO_DIAMOND_FUJI =
  "https://www.fujimotosuko-resort.jp/diamond_fuji/index.html";

// Checked against NAOJ on 2026-12-01 (December page and January page).
export const SKY_EVENTS: SkyEvent[] = [
  {
    id: "2026-12-01-last-quarter",
    name: "下弦",
    kind: "月",
    date: "2026-12-01",
    note: "月齢の節目。夜半ごろに昇る半月。",
    sourceUrl: NAOJ_2026_12,
  },
  {
    id: "2026-12-07-taisetsu",
    name: "大雪",
    kind: "季節",
    date: "2026-12-07",
    note: "季節の節目（太陽黄経255度）。",
    sourceUrl: NAOJ_2026_12,
  },
  {
    id: "2026-12-09-new-moon",
    name: "新月",
    kind: "月",
    date: "2026-12-09",
    note: "月明かりのない夜。星を見るにはいちばん暗い時期。",
    sourceUrl: NAOJ_2026_12,
  },
  {
    id: "2026-12-12-saturn-stationary",
    name: "土星が留",
    kind: "惑星",
    date: "2026-12-12",
    note: "土星の動きが止まって見える日。以後は東向きの動きに転じる。",
    sourceUrl: NAOJ_2026_12,
  },
  {
    id: "2026-12-13-neptune-jupiter-stationary",
    name: "海王星が留・木星が留",
    kind: "惑星",
    date: "2026-12-13",
    note: "木星はこの日を境に西向きの動き（逆行）に転じる。",
    sourceUrl: NAOJ_2026_12,
  },
  {
    id: "2026-12-14-geminids",
    name: "ふたご座流星群 極大",
    kind: "流星群",
    date: "2026-12-14",
    // NAOJ: best hours are Dec 15 00:00-02:00 near Tokyo, still 40-55/hr
    // toward dawn, so guidance runs to Dec 15 dawn, not Dec 15 00:00.
    guideUntil: "2026-12-15T05:00:00+09:00",
    timeLabel: "23時ごろ",
    note: "見頃は14日深夜から15日未明。暗い空で1時間に約60個。月明かりがなく、極大時刻も良いため絶好の条件。",
    sourceUrl: NAOJ_2026_12_GEMINIDS,
    pagePath: "/sky/2026-12-14-geminids",
  },
  {
    id: "2026-12-17-first-quarter",
    name: "上弦",
    kind: "月",
    date: "2026-12-17",
    note: "月齢の節目。夕方の空に半月。",
    sourceUrl: NAOJ_2026_12,
  },
  {
    id: "2026-12-22-winter-solstice",
    name: "冬至",
    kind: "季節",
    date: "2026-12-22",
    note: "季節の節目（太陽黄経270度）。一年でいちばん夜が長い日。",
    sourceUrl: NAOJ_2026_12,
  },
  {
    id: "2026-12-24-full-moon",
    name: "満月（2026年で地球に最も近い満月）",
    kind: "月",
    date: "2026-12-24",
    note: "2026年中で最も地球に近い満月（満月の瞬間は10時28分ごろ）。5月31日の最小の満月より、見かけの直径が約14%大きい。",
    sourceUrl: NAOJ_2026_12,
  },
  {
    id: "2026-12-28-motosuko-diamond-fuji",
    name: "元旦のダイヤモンド富士（本栖湖）",
    kind: "絶景",
    date: "2026-12-28",
    // The viewing event runs Dec 26 to Jan 6 (07:00-09:00); guidance must
    // not end on Dec 29, before the New Year's Day highlight.
    guideUntil: "2027-01-06T09:00:00+09:00",
    timeLabel: "日の出 8時02分",
    note: "富士本栖湖リゾートの「ダイヤモンド富士鑑賞会」は12月26日〜1月6日。元旦は朝2時から入場でき、日の出は8時02分（主催者の早見表）。大人1,000円、予約不要、駐車場は無料。天候で見えない日もあります。",
    sourceUrl: MOTOSUKO_DIAMOND_FUJI,
    sourceLabel: "富士本栖湖リゾート公式ページ",
    pagePath: "/sky/motosuko-diamond-fuji",
  },
  {
    id: "2026-12-31-last-quarter",
    name: "下弦",
    kind: "月",
    date: "2026-12-31",
    note: "月齢の節目。大晦日の夜半に昇る半月。",
    sourceUrl: NAOJ_2026_12,
  },
  {
    id: "2027-01-04-quadrantids",
    name: "しぶんぎ座流星群 極大",
    kind: "流星群",
    date: "2027-01-04",
    // Peak is at noon; the viewing window is the small hours of Jan 4.
    guideUntil: "2027-01-04T05:00:00+09:00",
    timeLabel: "12時ごろ（見頃は4日未明）",
    note: "極大は昼間にあたるため、見頃は4日の未明。暗い空で1時間に15〜20個程度。月の条件は良く、月明かりの影響は少ない。流星数は当たり外れが大きい。",
    sourceUrl: NAOJ_2027_01,
  },
  {
    id: "2027-01-04-venus-elongation",
    name: "金星が西方最大離角",
    kind: "惑星",
    date: "2027-01-04",
    note: "明け方の南東の空で、金星が太陽から最も離れて見える。明るさはマイナス4.6等ほど。",
    sourceUrl: NAOJ_2027_01,
  },
  {
    id: "2027-01-05-shokan",
    name: "小寒",
    kind: "季節",
    date: "2027-01-05",
    note: "季節の節目（太陽黄経285度）。寒の入り。",
    sourceUrl: NAOJ_2027_01,
  },
  {
    id: "2027-01-08-new-moon",
    name: "新月",
    kind: "月",
    date: "2027-01-08",
    note: "月明かりのない夜。星を見るにはいちばん暗い時期。",
    sourceUrl: NAOJ_2027_01,
  },
  {
    id: "2027-01-12-mars-stationary",
    name: "火星が留",
    kind: "惑星",
    date: "2027-01-12",
    note: "火星の動きが止まって見える日。以後は西向きの動き（逆行）に転じる。",
    sourceUrl: NAOJ_2027_01,
  },
  {
    id: "2027-01-16-first-quarter",
    name: "上弦",
    kind: "月",
    date: "2027-01-16",
    note: "月齢の節目。夕方の空に半月。",
    sourceUrl: NAOJ_2027_01,
  },
  {
    id: "2027-01-20-daikan",
    name: "大寒",
    kind: "季節",
    date: "2027-01-20",
    note: "季節の節目（太陽黄経300度）。一年でいちばん寒いころ。",
    sourceUrl: NAOJ_2027_01,
  },
  {
    id: "2027-01-22-full-moon",
    name: "満月（2027年で地球に最も近い満月）",
    kind: "月",
    date: "2027-01-22",
    note: "2027年中で最も地球に近い満月。",
    sourceUrl: NAOJ_2027_01,
  },
  {
    id: "2027-01-29-last-quarter",
    name: "下弦",
    kind: "月",
    date: "2027-01-29",
    note: "月齢の節目。夜半ごろに昇る半月。",
    sourceUrl: NAOJ_2027_01,
  },
];

/** The months the calendar can show, in order: "YYYY-MM". */
export const SKY_EVENT_MONTHS: string[] = Array.from(
  new Set(SKY_EVENTS.map((event) => event.date.slice(0, 7))),
).sort();

const jstDayFormat = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Tokyo",
});

/** "YYYY-MM-DD" of the given instant in JST. */
export function jstDateString(when: Date): string {
  return jstDayFormat.format(when);
}

function dayNumber(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

/** Whole days from JST today to the event's day (0 = today). */
export function daysUntil(event: SkyEvent, now: Date): number {
  return dayNumber(event.date) - dayNumber(jstDateString(now));
}

/** The instant guidance for the event ends: guideUntil when set, else the
 * end of the event's JST calendar day. */
export function skyEventGuideEnd(event: SkyEvent): Date {
  if (event.guideUntil) return new Date(event.guideUntil);
  const [y, m, d] = event.date.split("-").map(Number);
  // Midnight JST at the start of the next day.
  return new Date(Date.UTC(y, m - 1, d + 1) - 9 * 3_600_000);
}

/** True once guidance for the event has ended (see guideUntil). */
export function isSkyEventPast(event: SkyEvent, now: Date): boolean {
  return now.getTime() >= skyEventGuideEnd(event).getTime();
}

/** The next event still being guided at `now`, or null. An event whose
 * calendar day has passed but whose guideUntil has not (meteor shower
 * after midnight, multi-day scenic event) still counts. */
export function nextSkyEvent(
  now: Date,
  events: SkyEvent[] = SKY_EVENTS,
): SkyEvent | null {
  return events.find((event) => !isSkyEventPast(event, now)) ?? null;
}

export function skyEventsInMonth(month: string): SkyEvent[] {
  return SKY_EVENTS.filter((event) => event.date.startsWith(month));
}
