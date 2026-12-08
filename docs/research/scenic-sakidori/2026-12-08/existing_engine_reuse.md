# 既存エンジンの再利用可能性調査

2026年12月8日 JST。対象mainは `fd5765242591ef27899c23c25715789beb65860d`。コードの静的照合と構想文書の確認。稼働状態・最新CI・実機の検証は今回の研究範囲外。

## 構想と既存研究

[Issue #327](https://github.com/miyazaki1016/emergencyalert/issues/327) と [PR #328](https://github.com/miyazaki1016/emergencyalert/pull/328) を確認。PRのmain統合記録は [24035f4](https://github.com/miyazaki1016/emergencyalert/commit/24035f46bd863c6f63e0ef1f65d888da3c046cf7)。[構想台帳](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/docs/PRODUCT_VISION_INDEX.md#L391) のVISION-021は、仕事帰りや夕食後に利用者の場所に合った観賞機会を案内する方向を含む。今回の「知らなかったら見逃していた景色に出会える」はこの構想の観賞機会を補う。データ源・通知方法・公開方式は設計未確定。 [製品憲章](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/docs/SAKIKURU_PRODUCT_CHARTER.md)

[Issue #329](https://github.com/miyazaki1016/emergencyalert/issues/329)、[PR #330](https://github.com/miyazaki1016/emergencyalert/pull/330)、[PR #331](https://github.com/miyazaki1016/emergencyalert/pull/331) は空・季節・暮らしの既存研究。国立天文台の暦、当日の観賞可否、既存の空イベントと接続する方向を継承する。#331のISSやスターリンクに関する当時の記述は研究時点の案であり、現行mainには別に衛星計算コードがある。各案件の原本は参照のみ。

| 資産 | mainで確認した内容 | 再利用の判断と差分 |
|---|---|---|
| 満月・流星群の予定 | `skyEvents.ts` の日付・出典・イベント分類と `/sky` の表示。ふたご座ページあり。 [予定データ](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/lib/weather/skyEvents.ts) · [ふたご座](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/app/sky/2026-12-14-geminids/page.tsx) | 案内形式・出典リンク・生活時間との接続候補。精密な観測者基準の月位置は別途照合 |
| 月の見た目・地球儀 | `moonPhase` は平均朔望月定数による位相表示。 `moonSubPoint` は低精度の地心位置から直下点を計算。流星群の放射点・期間設定あり。 [moon.ts](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/lib/weather/moon.ts) · [Issue #395](https://github.com/miyazaki1016/emergencyalert/issues/395) | UIの粗い表示・候補日の入口。月の距離、観測者位置と高度、視差、時刻系を扱う精密位置の代用には精度が足りない |
| 太陽・昼夜 | `sunPosition` と `solarAltitude`。キャンバス描画で昼夜を表示。 [solarAmbience.ts](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/lib/weather/solarAmbience.ts) | 粗いフィルター・薄明表示候補。円盤半径、低高度での屈折、地形に対する見かけ方位・精度検証が必要 |
| ISS・スターリンク | CelesTrak TLE取込、SGP4、太陽照射判定、通過予測、打上げ群分類。 [TLE API](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/app/api/satellites/tle/route.ts) · [passes.ts](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/lib/weather/satellites/passes.ts) · [trains.ts](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/lib/weather/satellites/trains.ts) · [Issue #379](https://github.com/miyazaki1016/emergencyalert/issues/379) | 衛星機能は既存を継承。局所座標の思想を再利用できる。衛星の軌道伝播を月・太陽位置に転用する理由はない |
| 観測方向 | 同地点の衛星方位・仰角・距離を球面地球で計算。観測者標高の引数はなし。 [lookAngles.ts](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/lib/weather/satellites/lookAngles.ts) | ENU方位角の規約・テストを参照。精密計算に楕円体、観測者標高、地球固定座標、屈折の誤差を追加検証 |
| 地理 | Web Mercatorの地点／タイル変換。N03と全国雨研究の読取・空間分割。 [webMercator.ts](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/lib/weather/providers/jma/webMercator.ts) · [全国N03](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/lib/weather/rain/lightRainNationwideN03.ts) | 表示・自治体照合・探索範囲の分割を再利用候補にする。高度・山稜・建物形状は別データ。測地距離に地図タイル上の距離を使用しない |
| 気象 | 気象庁の雨画像・有効時刻取得・早期雨予測の既存経路。 [JmaPublicImageProvider.ts](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/lib/weather/providers/jma/JmaPublicImageProvider.ts) · [JmaEarlyRainForecastProvider.ts](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/lib/weather/providers/jma/JmaEarlyRainForecastProvider.ts) | 予報の発表時刻と有効時刻、欠測、検証方式を研究に流用。雨量だけから雲・遠景視程は判定できない |
| 再現・検証 | 既存の予測と実況照合、根拠保存、履歴照合の運用。 [開発履歴索引](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/docs/WORK_HISTORY_INDEX.md) · [開発台帳](https://github.com/miyazaki1016/emergencyalert/blob/fd5765242591ef27899c23c25715789beb65860d/docs/DEVELOPMENT_LEDGER.md) | 撮影成功例だけに偏らず、外れ・欠測・観賞不能の区分を採用。雨の閾値や精度数値の横流用は避ける |

関連する #315、#379、#395、#405 はIssue。#330／#331は別PRで、既存の「空のさきどり」研究と今回の個別立ち位置の検証を追跡できるようにする。天体・衛星の既存機能はユーザー確認とmainのコード証拠を併記。本番到達の判定は別。

次回は現行の太陽・月出力とJPL Horizonsの同時刻・同地点の差分を少数の基準ケースで測定し、許容角の広い候補探索に使える精度を判定する。今回は実装・既存機能変更・公開変更なし。
