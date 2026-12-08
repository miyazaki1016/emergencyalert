import type { Metadata } from "next";
import Link from "next/link";

const title = "元旦のダイヤモンド富士（富士本栖湖リゾート）｜さきどり";
const description = "山梨県の本栖湖では、年末年始に富士山の山頂から昇る初日の出「ダイヤモンド富士」が見られます。主催者の公式案内をもとに、開催期間・元旦の日の出時刻（早見表）・料金や行き方の注意をまとめました。";
const canonical = "https://emergencyalert.news/sky/motosuko-diamond-fuji";
const source = "https://www.fujimotosuko-resort.jp/diamond_fuji/index.html";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { type: "article", locale: "ja_JP", url: canonical, title, description },
};

const card = {
  marginTop: 18,
  padding: "clamp(16px, 4vw, 26px)",
  border: "1px solid #35516d",
  borderRadius: 16,
  background: "#11253b",
} as const;

const heading = { margin: "0 0 8px", fontSize: "1.2rem", lineHeight: 1.4 } as const;
const link = { color: "#b4e9ff", textUnderlineOffset: 4 } as const;

const sunriseRows: { date: string; dateTime: string; label: string }[] = [
  { date: "2026-12-28", dateTime: "2026-12-28T08:02:00+09:00", label: "8時02分" },
  { date: "2026-12-29", dateTime: "2026-12-29T08:02:00+09:00", label: "8時02分" },
  { date: "2026-12-30", dateTime: "2026-12-30T08:02:00+09:00", label: "8時02分" },
  { date: "2026-12-31", dateTime: "2026-12-31T08:03:00+09:00", label: "8時03分" },
  { date: "2027-01-01", dateTime: "2027-01-01T08:02:00+09:00", label: "8時02分" },
  { date: "2027-01-02", dateTime: "2027-01-02T08:02:00+09:00", label: "8時02分" },
  { date: "2027-01-03", dateTime: "2027-01-03T08:02:00+09:00", label: "8時02分" },
  { date: "2027-01-04", dateTime: "2027-01-04T08:03:00+09:00", label: "8時03分" },
  { date: "2027-01-05", dateTime: "2027-01-05T08:03:00+09:00", label: "8時03分" },
];

const dateLabelFormat = new Intl.DateTimeFormat("ja-JP", {
  month: "numeric",
  day: "numeric",
  weekday: "short",
  timeZone: "Asia/Tokyo",
});

function dateLabel(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return dateLabelFormat.format(new Date(Date.UTC(y, m - 1, d)));
}

export default function MotosukoDiamondFujiPage() {
  return (
    <main style={{
      minHeight: "100vh", boxSizing: "border-box", padding: "32px clamp(16px, 5vw, 48px) 48px",
      background: "radial-gradient(ellipse at 75% 0, #213e62, #101f35 50%, #0c1828 85%)",
      color: "#edf5ff", fontFamily: '"Hiragino Sans", "Noto Sans JP", system-ui, sans-serif', lineHeight: 1.7,
    }}>
      <article style={{ maxWidth: 700, marginInline: "auto" }}>
        <header>
          <p style={{ margin: 0, color: "#c0def7" }}>
            <time dateTime="2026-12-26">2026年12月26日</time>〜
            <time dateTime="2027-01-06">2027年1月6日</time>（中心は元旦の初日の出）
          </p>
          <h1 style={{ margin: "8px 0 12px", fontSize: "clamp(2rem, 8vw, 3.4rem)", lineHeight: 1.2 }}>
            元旦のダイヤモンド富士
          </h1>
          <p style={{ margin: "0 0 8px" }}>
            山梨県の本栖湖のほとりにある富士本栖湖リゾートでは、年末年始の12日間、「ダイヤモンド富士鑑賞会」が開かれます。湖の向こうにそびえる富士山の山頂から朝日が昇る——その瞬間を、主催者が用意した鑑賞エリアで待つ催しです。
          </p>
          <p style={{ margin: 0 }}>
            中心は、なんといっても元旦の朝。新しい年の最初の太陽が、富士山の頂に重なります。このページでは、主催者の公式案内をもとに、開催の日時・時刻の目安・行き方の注意をまとめました。
          </p>
        </header>

        <section style={card} aria-labelledby="new-year-sunrise">
          <h2 id="new-year-sunrise" style={heading}>元旦の初日の出</h2>
          <p style={{ margin: "0 0 8px", color: "#b4e9ff", fontWeight: 800, fontSize: "clamp(1.45rem, 6vw, 2.15rem)", lineHeight: 1.3 }}>
            <time dateTime="2027-01-01">2027年1月1日（金）</time>　日の出{" "}
            <time dateTime="2027-01-01T08:02:00+09:00">8時02分</time>（主催者の早見表）
          </p>
          <p style={{ margin: "0 0 8px" }}>
            入場：元旦のみ、<time dateTime="2027-01-01T02:00:00+09:00">朝2時</time>から入場できます（ほかの日は7時から）
          </p>
          <p style={{ margin: 0 }}>
            主催者の早見表では、元旦の日の出は8時02分。2時から入場でき、4時からは元旦限定のキッチンカーも出ます。暗いうちから湖畔で待って、空が明るみはじめる時間をゆっくり過ごす——元旦らしい朝の過ごし方です。
          </p>
        </section>

        <section style={card} aria-labelledby="sunrise-table">
          <h2 id="sunrise-table" style={heading}>日ごとの日の出の目安（主催者の早見表）</h2>
          <p style={{ margin: "0 0 8px" }}>
            鑑賞会は12月26日から1月6日まで。主催者の早見表に載っている日の出の目安は次のとおりです。
          </p>
          <table style={{ borderCollapse: "collapse", margin: "4px 0 8px" }}>
            <tbody>
              {sunriseRows.map((row) => (
                <tr key={row.date}>
                  <th scope="row" style={{ textAlign: "left", fontWeight: 400, padding: "2px 20px 2px 0" }}>
                    <time dateTime={row.date}>{dateLabel(row.date)}</time>
                  </th>
                  <td style={{ padding: "2px 0" }}>
                    <time dateTime={row.dateTime}>{row.label}</time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ margin: 0 }}>
            ※ 12月26日・27日と1月6日は、主催者の早見表に時刻の掲載がありませんでした。当日の目安は主催者の公式ページでご確認ください。
          </p>
        </section>

        <section style={card} aria-labelledby="event-info">
          <h2 id="event-info" style={heading}>開催の案内</h2>
          <ul style={{ margin: 0, paddingInlineStart: "1.25em" }}>
            <li>期間：2026年12月26日（土）〜2027年1月6日（水）</li>
            <li>時間：7時〜9時（入場は7時から。元旦のみ2時から）</li>
            <li>料金：大人（中学生以上）1,000円／小人（3歳〜小学生）500円</li>
            <li>予約：不要。当日、現金でのお支払いです</li>
            <li>駐車場：無料（約1,500台）</li>
          </ul>
        </section>

        <section style={card} aria-labelledby="before-you-go">
          <h2 id="before-you-go" style={heading}>行く前に</h2>
          <ul style={{ margin: 0, paddingInlineStart: "1.25em" }}>
            <li><strong>車での来場のみ</strong>です。早朝のため、電車・バスでは行けません。</li>
            <li>湖畔の朝は冷えます。例年の最低気温は −8℃〜−10℃ ほど。防寒はしっかりめに。</li>
            <li>元旦は2時入場と早い時間から開きますが、無理のない計画で。道中の安全が第一です。</li>
          </ul>
        </section>

        <section style={card} aria-labelledby="about-this-page">
          <h2 id="about-this-page" style={heading}>この案内について</h2>
          <ul style={{ margin: 0, paddingInlineStart: "1.25em" }}>
            <li>このページは、<strong>主催者（富士急グループ）の公式案内を紹介したもの</strong>です。さきどりが計算で予測した時刻ではありません。時刻の目安は主催者の早見表によります。</li>
            <li>天候によっては、ダイヤモンド富士を鑑賞できない場合があります（主催者の案内にも同じ注意書きがあります）。雲の向こう側では、太陽はいつもどおり昇っています。</li>
            <li>開催の条件が変わることもあります。出かける前に、主催者の公式ページで最新情報をご確認ください。</li>
          </ul>
        </section>

        <section style={card} aria-labelledby="if-you-miss-it">
          <h2 id="if-you-miss-it" style={heading}>見えなかったら／行けなくても</h2>
          <p style={{ margin: "0 0 8px" }}>
            見えなくても、がっかりしなくて大丈夫です。鑑賞会は1月6日まで続きますし、この景色は毎年の年末年始に巡ってきます。
          </p>
          <p style={{ margin: 0 }}>
            元旦の朝は、主催者のライブカメラで湖畔の様子を眺めることもできます（※配信の有無は主催者公式でご確認ください）。家からでも、初日の出の時間は共有できます。
          </p>
        </section>

        <footer style={{ marginTop: 24, color: "#c7d9eb" }}>
          <p>
            開催期間・時間・料金・入場方法は、富士本栖湖リゾート公式ページと富士急行株式会社のプレスリリース（2026年12月3日発表）によります。日の出の目安時刻は、主催者の早見表（公式ページ掲載）を2026年12月9日に確認しました。
          </p>
          <p>
            主催者公式ページ：<a href={source} style={link}>富士本栖湖リゾート「ダイヤモンド富士鑑賞会」</a>
          </p>
          <p style={{ margin: "0 0 8px" }}>
            <Link href="/sky" style={{ ...link, fontWeight: 700 }}>空の予定（カレンダー）へ</Link>
            ：ほかの空の出来事も見られます。
          </p>
          <Link href="/" style={{ ...link, fontWeight: 700 }}>全国地図に戻る</Link>
        </footer>
      </article>
    </main>
  );
}
