# アメふる 開発台帳

[総覧に戻る](PROJECT_OVERVIEW.md) · [旧台帳・全文保存版](https://github.com/miyazaki1016/emergencyalert/blob/9d47267330929aa4c2142bdd0c829185fe022d18/docs/DEVELOPMENT_LEDGER.md) · [旧運用索引・全文保存版](https://github.com/miyazaki1016/emergencyalert/blob/9d47267330929aa4c2142bdd0c829185fe022d18/docs/DEVELOPMENT_OPERATIONS_INDEX.md)

**案件の状態・担当・次の一手を更新する場所はここ。** 状態を変える際は、確認日・PRやブランチ・該当ファイル・検証証拠を残す。main、本番、実機は別々に判定する。

## 新トップの検証（2026-12-27、#512）

- 所有者「実際の作り込みできる？」、試作v10の全国／MY・雨雪同時警報を支持。既存の登録地点を表示と通知に共用し、表示のみでは通知を開始しない方向を相談。今回の第1段階は既存登録の読取と表示。新規の表示専用保存・通知設定編集・スキーマ変更は行わない。
- [Issue #512](https://github.com/miyazaki1016/emergencyalert/issues/512)／[着手前照合](https://github.com/miyazaki1016/emergencyalert/actions/runs/52069381600)：REVIEW_RECORDED・publication confirmed・preflight/publish成功。対象main `2602ef79b70cb6405298096e7e1552f8031672d0`、Issue指紋 `5f68d9de4ccb3a03ce3ab224c98f0b9cc9a1802f93bac2b348a05a9a3ff2b16f` 独立一致。
- ブランチ `feat/adaptive-home-512`、コードHEAD `07eb0cd21ae46a3433aa5a9635ee71f15166f7ea`。独立 `/dev/adaptive-home`、既存 `readEmergencyView` を再利用（読取失敗は未取得表示、配信鮮度独立確認は未接続）。既存 `watch_targets` の本人読取、既存地図の新トップ限定オプション、同じ公式気象警報区域の複数警報を保持、既存レベル4/5表示・動作を保護。MYは代表地点50km以内の参考表示で区域包含判定ではない。空の公式カレンダーを再利用（MY観賞計算は未接続）。
- 既存データ源：pull #61の優先順位／イベント契約を継承、#251の予報API再利用、#181の低ズーム走査は対象外。従来トップ／通知／事案／SNS／DB／本番は変更しない。
- 次の一手：純粋関数fixtureテスト、CI・PR前照合、検証用URLでの実データ・MY本人認証・スマホ表示を確認。実データ受入・CI・実機・本番は現時点未確認。Muse監査、本番公開・登録編集/通知設定・降雪量予報・交通波及は別工程。

- Draft [PR #513](https://github.com/miyazaki1016/emergencyalert/pull/513) 初版HEAD `6a69cbd611c410a44c4e75e62dff8b58b5252613`：[CI 52069976923](https://github.com/miyazaki1016/emergencyalert/actions/runs/52069976923) 5ジョブ成功・638テスト（新規5）・Next build。PR照合 [52070070677](https://github.com/miyazaki1016/emergencyalert/actions/runs/52070070677) 合格。Preview初版はREADY、`/dev/adaptive-home` HTTP200、警報保存情報未取得を表示。Preview API雨503／警報fallback（faceActive/bandActive欠落）、本番公開APIは雨200・警報25件を取得（15:42 JST）。Previewに本番DB設定や秘密鍵を移さず、Preview限定で本番の既存公開GET APIを利用する。警報応答の欠落・生成時刻3分超・整合不良を未取得扱い、収集源の鮮度はなお独立未確認。本番MYのブラウザセッションが異なるオリジンに共有されないことを明示。新規登録なし。コードHEAD `7ac7cc8c08397c31fe783d511bbca55d1d1962ee` で追加テスト4、再CI・再Preview待ち。\n
- 12/27 15:46 JST 第1段階の受入：[CI 52070520679](https://github.com/miyazaki1016/emergencyalert/actions/runs/52070520679) 5件成功、642テスト／88ファイル、PR照合 [52070520705](https://github.com/miyazaki1016/emergencyalert/actions/runs/52070520705) 合格。HEAD `d8bbe25b5a5e26b30f106944b5d8d87748f1d6f8` の独立Previewで公開GETから実警報と雨予報取得。[報告](https://github.com/miyazaki1016/emergencyalert/issues/512#issuecomment-8114157181)。
- 12/27 16:50 JST 所有者「検証版にどんどん肉付けしていこう」「りょ」。同一Issue本文の既存照合済み範囲・同一mainで継続。VISION-001/002/003/005/021に対応。新ホームだけに、現在地一時表示（端末の許可を得て画面内の表示に使用、DB保存・通知なし）、取得済み警報の種類別区域数、前回読取保持と最新配信未確認の明示、44px以上の主操作、既存全国大雨予報の時刻別カード（地図への時刻選択、地域は代表地点50km以内の参考値、欠損・更新待ちを別表示）を追加。既存の予報階級・データをそのまま利用し新規の雨予測はしない。読み取り時刻は取込カバレッジの証拠ではないため、正常な空応答・部分失敗・取込停止をこの既存契約から区別できないことを明示。前回情報は解除扱いしない。コードHEAD `0eefef604cfc79ad36d21c20ed14e44b195882c0`。実機・本人MY・最新配信の独立確認・気象解説のデータ接続・生活波及の取得は残る。現行本番・DB・通知・SNS・契約は未変更。新しい最新CI・Preview受入の証拠はIssue #512へ追記する。

- 12/27 17:32 JST 所有者「現在地が取れてるのかわからない」。同一検証範囲でGPSの未取得／取得中／成功／失敗、端末報告の推定精度と取得時刻、地図上の青点を明示。許可拒否・タイムアウト・測位不可能を区別。再取得はブラウザキャッシュを要求せず、全国／MY切替後の古いコールバックは無視。緊急レベル5の地図優先を維持。登録・通知・本番の変更なし。コードHEAD `bf2aa3062d94d4667c81bc7aca00dc84bbb2538b`、最新CIとプレビュー・実機確認は別途記録。

- 12/27 17:35–17:42 JST 所有者「できたら地名くらいわかれば」「塩浜までは難しい？」「町名データは持ってるよね？」。現行の住所入力は [Geolonia正規化](https://github.com/miyazaki1016/emergencyalert/blob/main/lib/places/searchPlaces.ts)（依存^3.1.0、外部全国住所データ）、GPS逆引きは既存Nominatim。現行N03は市区町村境界、Storage48ファイル（47都道府県＋manifest）、市区町村代表点1,905。現行DB public全40テーブル・Storage名を読取確認、町字専用マスター／境界は確認できず、MY個別登録にdisplay_address等あり。町名表示のため既存公共Nominatimに精密GPSを送信しない。新規検証のみ：[デジタル庁ABR東京都住居表示-街区マスター位置参照拡張](https://data.address-br.digital.go.jp/mt_rsdtdsp_blk_pos/pref/mt_rsdtdsp_blk_pos_pref13.csv.zip)、街区原典2020年・公開zip内2025-10-27、[利用規約](https://www.digital.go.jp/policies/base_registry_address_tos)に従い加工・出典明記。SHA256 `2de7b38314b176535976ac48aa72a4af08dd9c17e92eb5c23588352bc216a493`。137,290元行→137,210重複除外済み代表点、3,675参考地名、圧縮565,741B／Base64 754,324BをGPS取得後に同一オリジン固定URLから遅延読込。端末内位置照合・局所近似距離と端末誤差の上限・異名近接時は未確認。住所確定・区域包含判定はしない。町字の中心点だけでは近隣の別町に取り違えることを確認したため街区代表点を使用。ユーザーの座標は記録しない。対象は東京都の街区データがある場所のみ。全国化、2027年1月予定のABR形式変更、iPhone実機は残課題。処理コード・再生成手順HEAD `75964fd7d349bea0baef45920edf6d75c020340f`。本番・DB・既存住所検索機能・通知は変更なし。

## 全国大雨事案記録の復旧（2026-12-26）

[Issue #506](https://github.com/miyazaki1016/emergencyalert/issues/506) · [原因・本番読み取り証拠](https://github.com/miyazaki1016/emergencyalert/issues/506#issuecomment-8062010136) · [6自治体の再現](https://github.com/miyazaki1016/emergencyalert/issues/506#issuecomment-8069981639) · [着手前照合](https://github.com/miyazaki1016/emergencyalert/actions/runs/51818298410)

- 本人の12/26 01:58 JST決定：修正を優先し、期限掃除のタイムアウト要因の詳しい調査は次工程。事案取り込みのRPC内DELETEがSQLSTATE 57014により停止、12/13 12:55 JSTから事案進行停止。予報タイル側は別に進行。
- 作業ブランチ `fix/506-case-ingest-cleanup-isolation`、コード・隔離試験コミット `f1b168813c23bde511fff2a3433d00475f414fd6`。期限切れ詳細の掃除を最大100行の独立RPCとして分離、通常取り込みとカーソル進行に混ぜない。永続事案、期限前の版、要約を保護。既存の詳細/延長帯判定を維持。
- 隔離Postgres互換エンジン（PGlite）で既存SQL統合テスト・掃除失敗57014注入後の登録/カーソル・上限/権限/保護・6自治体を実行し合格。最新GitHub CI／Muse監査／main／本番／実機は未確認。本番データ変更・本番ジョブ手動起動・SNS操作なし。
- 12/26 02:07 JST 本人「OKだったら本番のせちゃっていいよ」：本番受入に必要な安全ゲートも同じPRで実装。60分超（予報の最大範囲）の欠落は終了を捏造せず「記録中断」として保存し、同自治体の新しい事案を独立して作成する。古いactiveリンクを排除し、投稿予定/再試行のslug・有効時刻・階級が保存版と一致しない時は送信保留。動画は一致する版から生成。コードHEAD `a506f799050e3f402e4de46e59b019164ceff0c2` で上記追加の隔離SQLと純粋TS照合テスト合格。最新CI、本番反映、自然な次回事案生成と動画の受入は未確認。
- 続き：掃除を独立させても12日間の欠落は自動復元されない。期限切れ遅延の負荷原因調査は復旧確認後の第2段階。既投稿削除・再送は対象外。

## MYアメふる本体の棚卸し・本番受入（2026-12-07）

[Issue #452](https://github.com/miyazaki1016/emergencyalert/issues/452) · [着手前照合合格](https://github.com/miyazaki1016/emergencyalert/actions/runs/47768953918) · [窓口報告](https://github.com/miyazaki1016/emergencyalert/issues/428#issuecomment-7474576379)  
確認時の main は `4e29af4125b825c0b3b0d40395b38e28788e2052`。本番の稼働・配信記録・端末表示はそれぞれの証拠で判断する。

| 機能・エンジン | 確認した仕様・状態 | 残りの受入・精査 |
| --- | --- | --- |
| 登録地点・監視設定 | 有効地点16/16が観測時点の直近10分以内に更新。 | 地点登録・編集・無効化・通知切替・位置検索の現行UIと端末動作を確認。 |
| 5分監視 | [#256](https://github.com/miyazaki1016/emergencyalert/issues/256#issuecomment-7474581739)。Cloudflare経由へ移行した運用を再利用。15:05:55〜16:00:55 JSTの12枠が5分間隔でActions成功。最新の関数呼出し成功、最新地点更新16:02:07 JST。 | Cloudflare側の起動ログとの直接突合、長期欠落率と復旧手順の確認。 |
| 実況・予報と行動判定 | [#205](https://github.com/miyazaki1016/emergencyalert/issues/205) のC案は実況の鮮度と直前の確定天気を再利用し、対象の弱雨・洗濯物通知の本文を分岐する。 | 現行の観測欠損、予報更新、雨量境界と通知可否を各入口の実装・試験へ対応づける。 |
| 雨通知C案 | [#206](https://github.com/miyazaki1016/emergencyalert/pull/206) は統合・配備済み。本番 `watch-rain` v50 ACTIVE にC案あり。成功配信記録はDRY文言17件、RAINING文言3件、最新12/07 07:21:31 JST。 | 実機の表示と、旧版との件数・時刻の同等性は未確認。 |
| エピソード・終了通知・強雨格上げ | 既存の予測エピソードは [#104](https://github.com/miyazaki1016/emergencyalert/pull/104) を再利用。[#449](https://github.com/miyazaki1016/emergencyalert/issues/449) が終了通知の順序不整合を追跡。タイトルはMuseの [#450](https://github.com/miyazaki1016/emergencyalert/pull/450) が統合済み。タイトルは本番v51に配備済み。 | 項目1の自然な格上げ通知で表示を確認する。項目2は[担当確認](https://github.com/miyazaki1016/emergencyalert/issues/428#issuecomment-7474787352)後に[Draft PR #454](https://github.com/miyazaki1016/emergencyalert/pull/454)へ実装。Museの独立検証と本番受入が残る。 |
| Web Push・重複抑止 | [#104](https://github.com/miyazaki1016/emergencyalert/pull/104) の地点単位リースと購読別送信権。過去24時間に同一地点・イベントキー・購読の重複記録0件。 | 別イベントキー間の意味上の重複と購読先端末の受信は別途確認。 |
| 通知履歴・実天気フィードバック・判定根拠 | [#65](https://github.com/miyazaki1016/emergencyalert/pull/65) は7日間の配信履歴と回答の第1段階を統合。固有の通知履歴への遷移や判定根拠には [#63](https://github.com/miyazaki1016/emergencyalert/pull/63) の未統合成果がある。 | 現行の本番API・保存・再表示・実機遷移を照合し、#63の要素が後続PRで取り込まれたかを確認。旧WIPをそのまま統合しない。 |

棚卸しは初回の記録。MY画面・認証と購読、雨の予測／実況入力、履歴／評価の各入口を現行mainでたどり、機能ごとに仕様とテストの対応、既存PR、未完了の受入を埋める。新規変更と配備は案件ごとの担当・承認に従う。

## JASPIC分割継続の移設後認証修復（2026-11-29）

- [Issue #338](https://github.com/miyazaki1016/emergencyalert/issues/338)、[着手前照合合格](https://github.com/miyazaki1016/emergencyalert/actions/runs/46164373856)。11/27は広島21件中20件SENT、1件PREPARED。11/28は古いキューを検出して安全停止。
- 初回定時関数は新Vercel用Vault名、継続scannerは旧Vault名だった。旧認証による非送信previewはHTTP401（request 51847）。既存のscanner・定時関数の参照を新Vault名に揃える。20件分割、23時間制限、UNKNOWN停止、起動1回、完了通知の冪等性は維持。
- 旧・新トークンが共存する0/20/34/50/100件のSQL試験で全起動の認証を照合し、新トークン欠落時に旧へ戻らず停止する回帰試験を追加。CI成功・バックアップ・本番適用・復旧送信の結果はIssueへ記録する。
- 復旧完了：今回広島1件・滋賀0件を追加送信。11/27累計は広島21・滋賀0、両県とも失敗/不明/未送信0。復旧後preview51850で新規/更新差分0、隔離0。Gmail受付・SENTを確認、配信先の受信は未確認。[最終証拠](https://github.com/miyazaki1016/emergencyalert/issues/338#issuecomment-7242247676)。
- 完了通知はcompletion:2026-11-27の1行・1試行、Resend受付と管理者Gmail INBOXの1通到着を確認。main `5c07b43370afd5760b4627ae2c7b6fa4ad20f0b3`、[CI](https://github.com/miyazaki1016/emergencyalert/actions/runs/46164917198)・[SQL](https://github.com/miyazaki1016/emergencyalert/actions/runs/46164917277)成功。本番migration `jaspic_continuation_current_credential_338` 適用済み。次回定時の自動継続実績は運用観測で確認する。
- 送信開始後の台帳・baselineの過去版上書きは禁止。バックアップは `jaspic_backup_20261129_continuation`。切戻しは保存済み関数定義に限定し、送信済み/結果不明台帳を保持する。

## JASPIC DB保存タイムアウトの復旧（2026-11-26）

- [Issue #308](https://github.com/miyazaki1016/emergencyalert/issues/308)、[PR #309](https://github.com/miyazaki1016/emergencyalert/pull/309)。18時run `88dee18e-970f-4180-a453-e4c9ba8a3e20` は認証正常後prepare-deliveryで失敗。PostgreSQL/PostgRESTログでSQLSTATE 57014、statement_timeout 8秒を確認。
- [着手前照合](https://github.com/miyazaki1016/emergencyalert/actions/runs/45814003350) は公開確定REVIEW_RECORDED。既存原子的保存を継承し、同一payloadへのUPDATEを省く。本番量のロールバック試験は約794ms。これは負荷の異なる18時の処理時間保証ではない。
- DB変更前に管理者専用バックアップ `jaspic_backup_20261126_prepare` を取得。復旧は保存済み関数定義を戻す。送信開始後は台帳やbaseline全体の過去版上書きをせず、SENT/UNKNOWNを保存する。
- 次は最新HEADのCI成功、本番SQL適用、候補広島17・滋賀6の再確認、未送信配信と県別結果の記録。送信前時点の候補件数であり実送信の証明ではない。

## 全国大雨予報・MYアメふるの5分周期移行（2026-11-16）

- [Issue #250](https://github.com/miyazaki1016/emergencyalert/issues/250) の [着手前照合](https://github.com/miyazaki1016/emergencyalert/actions/runs/43849922596) は公開確定、preflight成功、REVIEW_RECORDED。
- ブランチ `feat/rain-actions-schedule-250` で、PR #243の全国スキャナとLRPM、既存のwatch-rainをActionsにつなぐ。根拠、稼働手順、残課題は[作業記録](NATIONAL_RAIN_ACTIONS_250.md)を参照。
- 次はDraft PRの最新HEADのCIと隔離受入。本番Storage配置、保存SQL、スケジュール有効化、実通知、main統合は承認後。

## さきどりトップの全国大雨カード（2026-11-16）

- [Issue #209](https://github.com/miyazaki1016/emergencyalert/issues/209) の [着手前照合](https://github.com/miyazaki1016/emergencyalert/actions/runs/43871482625) はREVIEW_RECORDED。
- PR #251の保存基盤を起点に、250m・1kmのカード、予報タイル再生、独立したMP4書き出しを開発。検証手順と承認事項は[作業記録](NATIONAL_FORECAST_HOME_209.md)を参照。

## 全国大雨予報トップへの切り替え（2026-11-20）

- [Issue #281](https://github.com/miyazaki1016/emergencyalert/issues/281) の [着手前照合](https://github.com/miyazaki1016/emergencyalert/actions/runs/44713618332) は公開確定、preflight成功、REVIEW_RECORDED。[Draft PR #282](https://github.com/miyazaki1016/emergencyalert/pull/282) の `d5d41b17` から再開。
- 既存の階級・県別一覧を再利用し、時間帯の色を各予報時刻の階級に対応させる。要約には最大階級の地域数・県、取得済み予報の終端、延長帯の未取得を表示。PR #253から旧通知URLのクリック遷移を再利用し、クエリとハッシュを維持する。
- 検証対象はDraft PRの最新コミット。iPhone Safariでのホーム画面起動・通知タップ・雨雲再生の実機受入は未完了。main統合と本番反映は別途承認が必要。

## 全国大雨予報のタイル単位更新（2026-11-21）

- [Issue #285](https://github.com/miyazaki1016/emergencyalert/issues/285) と [#256 の差し替え条件](https://github.com/miyazaki1016/emergencyalert/issues/256#issuecomment-7058271964)。同じ対象時刻・解像度帯・z4座標で、必要なz10と市区町村の照合が完了した最新版を採用。処理途中は前の完成版を保持し、一度も完了していない地域は未取得と表示する。
- 新しい対象一覧と残り時間のある未完了版を5分周期で走査。詳細タイルの読取結果を保持し、公開待ちで停止せず次回に引き継ぐ。取得結果は対象時刻から24時間保持し、Actionsにも基準時刻・対象時刻・広域座標・残件数を記録する。
- 新テーブルは `service_role` に限定。既存のスナップショットは新テーブルに有効な完成版が入るまで表示の予備経路に使う。MY監視と投稿は別経路。

## 中断・再開チェックポイント

担当ソラは[中断・復帰手順](WORK_RESUME.md)に沿って、再開地点と証拠を記録する。通知文C案は既存の [Issue #205](https://github.com/miyazaki1016/emergencyalert/issues/205) の作業記録から再開できる。

<!-- work-resume:v1
{
  "checkpoints": [
    {
      "issue": 205,
      "goal": "弱雨の通知文C案の検証と受入",
      "status": "active",
      "updated": "2026-11-12",
      "blocked_by": [],
      "next": "Draft PR #206とIssue #205の検証記録を引き継ぎ、最新HEADのCIと残る実機・本番受入条件を確認する。",
      "completion": "通知本文だけの変更であることを確認し、必要な検証と本番・実機受入の証拠を残す。",
      "resumed": {
        "by": "アメふる担当ソラ",
        "at": "2026-11-11T19:33:16+09:00",
        "from": "弱雨通知調査の既存記録からC案の本文限定実装に移行し、Draft PR #206に引き継いだ記録",
        "evidence": "https://github.com/miyazaki1016/emergencyalert/issues/204#issuecomment-6793492527"
      },
      "evidence": [
        "https://github.com/miyazaki1016/emergencyalert/issues/202",
        "https://github.com/miyazaki1016/emergencyalert/issues/204#issuecomment-6770293012",
        "https://github.com/miyazaki1016/emergencyalert/issues/205#issuecomment-6793489675",
        "https://github.com/miyazaki1016/emergencyalert/pull/206"
      ],
      "stages": {
        "implementation": {
          "status": "passed",
          "evidence": [
            "https://github.com/miyazaki1016/emergencyalert/pull/206"
          ]
        },
        "verification": {
          "status": "passed",
          "pr": 206,
          "head_sha": "c47298d6b895a6445e99e742969f4221ab2e389e",
          "evidence": [
            "https://github.com/miyazaki1016/emergencyalert/actions/runs/43005847163"
          ]
        },
        "main": {
          "status": "unconfirmed",
          "evidence": []
        },
        "production": {
          "status": "unconfirmed",
          "evidence": []
        },
        "device": {
          "status": "unconfirmed",
          "evidence": []
        }
      }
    },
    {
      "issue": 338,
      "goal": "JASPIC移設後の分割自動継続を修復し残件と後続差分を安全復旧",
      "status": "complete",
      "updated": "2026-11-29",
      "blocked_by": [],
      "next": "次回定時実行の実台帳を運用観測する。未送信・不明の残件はなし。",
      "completion": "最新CI・SQL成功、本番適用、PREPARED1件送信、後続差分0、完了通知1通受信",
      "evidence": [
        "https://github.com/miyazaki1016/emergencyalert/issues/338#issuecomment-7242247676",
        "https://github.com/miyazaki1016/emergencyalert/pull/339"
      ],
      "stages": {
        "implementation": {
          "status": "passed",
          "evidence": [
            "https://github.com/miyazaki1016/emergencyalert/pull/339"
          ]
        },
        "verification": {
          "status": "passed",
          "pr": 339,
          "head_sha": "1803b7b08f2e94b0543756da01cefa99af494799",
          "evidence": [
            "https://github.com/miyazaki1016/emergencyalert/actions/runs/46164742175",
            "https://github.com/miyazaki1016/emergencyalert/actions/runs/46164742144"
          ]
        },
        "main": {
          "status": "passed",
          "evidence": [
            "https://github.com/miyazaki1016/emergencyalert/commit/5c07b43370afd5760b4627ae2c7b6fa4ad20f0b3"
          ]
        },
        "production": {
          "status": "passed",
          "evidence": [
            "https://github.com/miyazaki1016/emergencyalert/issues/338#issuecomment-7242247676"
          ]
        },
        "device": {
          "status": "not_applicable",
          "evidence": [
            "https://github.com/miyazaki1016/emergencyalert/issues/338#issuecomment-7242247676"
          ],
          "reason": "DB関数とバックエンド復旧。実機UI変更なし。Gmail APIで管理者INBOX受信を確認。"
        }
      }
    },
    {
      "issue": 429,
      "goal": "着手前照合と構想・思想継承の統合",
      "status": "review",
      "updated": "2026-12-04",
      "pause_reason": "",
      "blocked_by": [],
      "next": "最新HEADの必要CIとMuse独立レビューを確認し、指摘対応後に同じHEADを再検証する。",
      "completion": "両案件の必要CIとMuseレビュー合格、main統合後の棚卸し・着手前照合確認、窓口報告。",
      "evidence": [
        "https://github.com/miyazaki1016/emergencyalert/issues/429",
        "https://github.com/miyazaki1016/emergencyalert/actions/runs/47177395370",
        "https://github.com/miyazaki1016/emergencyalert/pull/328",
        "https://github.com/miyazaki1016/emergencyalert/pull/430"
      ]
    },
    {
      "issue": 327,
      "goal": "構想・基本思想を復元し、継続保存と実装整合性照合を検証する",
      "status": "active",
      "updated": "2026-12-08",
      "blocked_by": [],
      "next": "main統合後の棚卸しと着手前照合を確認する。GitHub連携タスク再開時に、通常チャットの自発保存試験を実施し、保存先URL・コミットSHA・再取得結果を #428 に報告する。",
      "completion": "文書受入：旧総覧の移行、構想・実装の差異記録、独立通常チャットの復元、最新CI、Muse受入、main統合後の確認。自発保存試験は所有者判断により連携再開時の残件。過去の試験は未達。",
      "evidence": [
        "https://github.com/miyazaki1016/emergencyalert/commit/1f09d8e3b2ad05a028f82334dad62929dd669956",
        "https://github.com/miyazaki1016/emergencyalert/commit/ceb71e535bcf2634f5f16e0998a1e08aa971cf08",
        "https://github.com/miyazaki1016/emergencyalert/issues/327",
        "https://github.com/miyazaki1016/emergencyalert/pull/328",
        "https://github.com/miyazaki1016/emergencyalert/commit/8995c91244a1cf3a8a691c4e9cfe142b42c3a433",
        "https://github.com/miyazaki1016/emergencyalert/issues/327#issuecomment-7238805021",
        "https://github.com/miyazaki1016/emergencyalert/actions/runs/46120887723",
        "https://github.com/miyazaki1016/emergencyalert/blob/docs/vision-continuity-327/docs/PRODUCT_VISION_INDEX.md",
        "https://github.com/miyazaki1016/emergencyalert/commit/172716a415d7e378cebf19d670514ab697b2eb2e",
        "https://github.com/miyazaki1016/emergencyalert/commit/20a58cefdf98bfed0fc18982b292f5998db95982",
        "https://github.com/miyazaki1016/emergencyalert/blob/docs/vision-continuity-327/docs/VISION_MIGRATION_LEDGER.md",
        "https://github.com/miyazaki1016/emergencyalert/commit/426163a2a3a4f32b92dcffa786e03ed46cdf8d58",
        "https://github.com/miyazaki1016/emergencyalert/actions/runs/47966673243",
        "https://github.com/miyazaki1016/emergencyalert/commit/24035f46bd863c6f63e0ef1f65d888da3c046cf7",
        "https://github.com/miyazaki1016/emergencyalert/issues/428#issuecomment-7503866742"
      ],
      "stages": {
        "implementation": {
          "status": "passed",
          "evidence": [
            "https://github.com/miyazaki1016/emergencyalert/issues/428#issuecomment-7503866742"
          ]
        },
        "verification": {
          "status": "unconfirmed",
          "pr": 328,
          "head_sha": "20a58cefdf98bfed0fc18982b292f5998db95982",
          "evidence": [
            "https://github.com/miyazaki1016/emergencyalert/actions/runs/46158653174",
            "https://github.com/miyazaki1016/emergencyalert/actions/runs/46158653150",
            "https://github.com/miyazaki1016/emergencyalert/actions/runs/46158653154",
            "https://github.com/miyazaki1016/emergencyalert/actions/runs/46158653212"
          ]
        },
        "main": {
          "status": "passed",
          "evidence": [
            "https://github.com/miyazaki1016/emergencyalert/commit/24035f46bd863c6f63e0ef1f65d888da3c046cf7"
          ]
        },
        "production": {
          "status": "not_applicable",
          "evidence": [
            "https://github.com/miyazaki1016/emergencyalert/issues/327"
          ]
        },
        "device": {
          "status": "not_applicable",
          "evidence": [
            "https://github.com/miyazaki1016/emergencyalert/issues/327"
          ]
        }
      },
      "pause_reason": "",
      "review_when": "GitHub連携タスク再開時に自発保存を再試験し、未達の場合はフォローアップとして扱う。"
    },
    {
      "issue": 479,
      "goal": "既存ダッシュボードの開発・構想・思想・研究の統合棚卸し",
      "status": "active",
      "updated": "2026-12-09",
      "blocked_by": [],
      "next": "Draft PRの最新HEADで必要CI・独立レビュー・受入試験を確認し、合格後に既存ダッシュボードと朝8時同期を検証する。",
      "completion": "両mainの反映、共有検索・ダッシュボード・朝8時同期の動作確認と証拠記録。",
      "evidence": [
        "https://github.com/miyazaki1016/emergencyalert/issues/479",
        "https://github.com/miyazaki1016/emergencyalert/actions/runs/48207212043"
      ]
    }
  ]
}
-->

## 再開時に見る案件

| 案件 | 確認すること | 根拠・入口 |
| --- | --- | --- |
| 雨の判定ラボ・自動照合 | PR #159はmainに統合済み。以降のPR、本番、実機状態は個別に確認 | [PR #159](https://github.com/miyazaki1016/emergencyalert/pull/159) · [判定ラボ](RAIN_RESEARCH_DASHBOARD_20261029.md) |
| 雨の判定ラボ・保留表示改善 | PR #160はブランチ実装済み、CI成功。main・本番・実機は未確認 | [PR #160](https://github.com/miyazaki1016/emergencyalert/pull/160) · A-07 |
| 予測通知の重複抑制 | 自然接近での重複減少の確認は旧記録から追跡。実装の証拠と運用観測を分ける | [実装・検証記録](FORECAST_EPISODE_FIX_20261029.md) · A-01 |
| 防犯情報メール | 雨通知とは独立。PRと本番設定の状態を確認して再開 | [Issue #154](https://github.com/miyazaki1016/emergencyalert/issues/154) · [PR #155](https://github.com/miyazaki1016/emergencyalert/pull/155) |

## 案件一覧

運用索引から引き継いだ下表は **2026-11-01時点の記録**。移管時に完了・本番・担当の受諾を再認定していない。更新時は個別の確認日を状態欄に添える。

| ID | 作業 | 記録上の状態 | 引き継ぎ先 | 証拠・所在 | 次の一手 |
| --- | --- | --- | --- | --- | --- |
| A-01 | 重複通知・エピソード | 担当側で検証中 | アメふる担当ソラ | [FORECAST_EPISODE_FIX_20261029.md](FORECAST_EPISODE_FIX_20261029.md) | 担当ソラの検証結果を受領して台帳更新 |
| A-02 | 予測40分後通知・30分境界 | 記録済み・仕様判断待ち | アメふる担当ソラ | [FORECAST_HORIZON_20261101.md](audits/FORECAST_HORIZON_20261101.md) | 通知ID576の確認事実を担当へ引継ぎ。精度検証はしない |
| A-03 | 旧履歴Deep Link | mainに主要ロジック確認済み・差分未評価 | アメふる担当ソラ | [FEATURE_RECONCILIATION_20261101.md](audits/FEATURE_RECONCILIATION_20261101.md) | 不足の断定を避け担当側判断待ち |
| A-04 | 旧履歴復元計画 | 復元しない方針・保全 | 棚卸し担当ソラ | [INVENTORY_RECONCILIATION_20261101.md](audits/INVENTORY_RECONCILIATION_20261101.md) | 旧移行手順を実行しない |
| A-05 | 雨域研究・旧通知テスト | 旧資産保全・照合待ち | アメふる担当ソラ | [TEST_CASE_RECONCILIATION_20261101.md](audits/TEST_CASE_RECONCILIATION_20261101.md) | 現行実装との重複確認は担当へ引継ぎ |
| A-06 | 匿名認証・旧監査証拠 | 保全 | 棚卸し担当ソラ | [LEGACY_AUDIT_FOLLOWUP_20261101.md](audits/LEGACY_AUDIT_FOLLOWUP_20261101.md) | 旧資料を保全し無断で認証復元しない |

| A-07 | 雨の判定ラボ・保留表示改善（PR #160） | 2026-11-05確認：B ブランチ実装・main未統合。CI成功（run 41965440350）／Vercelプレビューはbuild-rate-limit／本番未反映／実機未確認 | アメふる担当ソラ | [PR #160](https://github.com/miyazaki1016/emergencyalert/pull/160) · `fix/rain-lab-hold-copy-20261105` · head `c5a46647e183eb00e335cefc3af4054733db9bd7` · `lib/research/rainMismatch.ts` / `app/dev/rain-lab/RainLab.tsx` / `tests/rainMismatch.test.ts` | Vercel build-rate-limit解除確認 → 必要なプレビュー → main統合 → 本番READY確認 → iPhone実機確認。CI成功済み。制限の解除を確認し、未確認を完了扱いしない |

## 更新手順

1. [最新の棚卸し結果](https://github.com/miyazaki1016/emergencyalert/actions)から変化を拾う。結果が取得できないときは変化なしと扱わない。
2. 既存案件ID、PR・コミット、ブランチの詳細資料と照合する。新規案件には一意のIDと再開リンクを付ける。
3. 確認できた変化だけをこの台帳に反映する。設計・テスト・調査の長文は個別資料へ。完了の判定には実際の証拠を添える。

[運用索引](DEVELOPMENT_OPERATIONS_INDEX.md)は棚卸しが参照する案件IDと自動取得情報の互換入口。そこに状態・担当・次の一手を書き直さない。

<!-- INVENTORY_FACTS_START -->
## GitHub自動取得の事実（確認用）

> この欄はPRメタデータの記録であり、開発完了・本番反映の認定ではありません。

| PR | タイトル | 状態 | head SHA | 更新日時 |
| --- | --- | --- | --- | --- |
| #1 | Verify seven JMA PNG bands; withdraw unsupported yellow mapping | merged | `891318d7026f1c90209341a48c38ec8df0d879e8` | 2026-09-23T10:42:16Z |
| #2 | feat: add PWA foundation for iPhone and Android | merged | `3618081f7307ad4690021a345e72411bb41c9cbc` | 2026-09-23T17:05:04Z |
| #3 | fix: add PWA install icons | merged | `bb6c7ae27a4bf1cbb6e1e0d60f9c1630f9f6080f` | 2026-09-23T22:41:40Z |
| #4 | fix: improve Japanese address search normalization | merged | `9f6b368065bd575bb4c9de753b40bad8cd1ae2d3` | 2026-09-23T23:13:48Z |
| #5 | feat: support Japanese street address search | merged | `48f712e77622b5a4969fb8eb6ad8629e4e7b9a13` | 2026-09-23T23:36:16Z |
| #6 | feat: allow deleting watch targets | merged | `a2c4c5970436745d8fef1ce2cefe64b2984e2d3a` | 2026-09-23T23:26:27Z |
| #7 | fix: route Japanese numeric addresses to address normalizer | merged | `1896f541792a3bffa860d66cc02413e27b50346d` | 2026-09-23T23:43:07Z |
| #8 | feat: add web push subscription flow | merged | `8b845d1d4cd51dec313abf5d27c21ac501a66a9c` | 2026-09-24T04:36:50Z |
| #9 | feat: make watch ON/OFF state visually clear | merged | `1b5649b6d7a57d501b2d4f57f600f6ab45d69c27` | 2026-09-24T04:17:19Z |
| #10 | chore: add authenticated push test button | merged | `9ea4e2e986a4864a25f8d713593ce685483b148b` | 2026-09-24T05:25:17Z |
| #11 | fix: avoid false push test failure status | merged | `55c57d4d2a83d53ec341bc176a2638ad826abd10` | 2026-09-24T05:34:35Z |
| #12 | test: cover actionable rain notification boundary | merged | `2f7c0aa1109a5a81cc404d8bb69c3a98ff3fd2de` | 2026-09-24T06:03:16Z |
| #13 | test: cover watch-rain notification decision | merged | `9ef39b430206d362852116d7cab9c2daa9f8c897` | 2026-09-24T07:07:35Z |
| #14 | chore: remove temporary push test UI | merged | `604eeeab1ef39e701a7c133613bb8ff10b7224b5` | 2026-09-24T07:11:00Z |
| #15 | fix: resubscribe when VAPID key changes | merged | `9f182608fb0dfe8dc56129f8938bb745cb893ec2` | 2026-09-24T07:29:39Z |
| #16 | chore: source-control production watch-rain | merged | `0aac1241eb6852512f6a03b788f4d85df14e9881` | 2026-09-24T11:13:14Z |
| #17 | refactor: test production watch notification decision | merged | `d1146ef7a2a82685f519d7f69d60cebac325db9f` | 2026-09-24T11:20:04Z |
| #18 | fix: clear place search after registration | merged | `e5408f5823004ab67f4d0a191d052d8131fe2a0a` | 2026-09-24T11:45:21Z |
| #19 | docs: define living emergency and laundry alert direction | merged | `80d09c1bcd31ff5c5c3fb82daead0bd92220cde5` | 2026-09-24T13:58:46Z |
| #20 | feat: add early rain forecast provider | merged | `03e4d17c5ed6660517b7c970ff0bceeb4ab42c31` | 2026-09-24T14:27:03Z |
| #21 | feat: expose early rain forecast prototype API | closed | `6dca8cedc99d2e468cc1d1bbf86a03f1f82bb739` | 2026-09-24T15:51:44Z |
| #22 | fix: clear place search UI after registration | merged | `0c6e8e182d78c9dda143ce4dfed807a0b0291aea` | 2026-09-24T15:44:45Z |
| #23 | feat: expose early rain forecast prototype API | merged | `99df471a5c30908e4925def8a2463ff37af6dff2` | 2026-09-24T15:53:27Z |
| #24 | test: cover early rain prototype API | merged | `0d9bea1c83478b525faddc73628e320bb430f1ae` | 2026-09-24T16:04:30Z |
| #25 | test: verify live JMA early rain data in CI | open | `55174d5c0de802fa06ada23b6ce77aab8840bf6a` | 2026-09-24T23:49:53Z |
| #26 | Use targetTimes member in JMA early forecast tile URL | merged | `3e21ed4d4dacb2cc4827a9560f407a81fee8e273` | 2026-09-24T23:09:13Z |
| #27 | Restore push notification status after reopening app | merged | `c4559c3d7037081cf468f0a34ac6f1e3b7d87ab1` | 2026-09-25T13:42:40Z |
| #28 | Refine persistent light-rain notification boundary | merged | `46b2540bcc07f94909554598857c04a77b7e5d4f` | 2026-09-25T18:52:50Z |
| #29 | Prevent duplicate watch target registration | merged | `9e6fbd0bb0f4f7d2a09777029d4ae9df2c6d3126` | 2026-09-25T19:07:58Z |
| #30 | Deduplicate place search results | merged | `c4182df79a20538e5671d4c6f5ee82172657cbec` | 2026-09-25T19:15:01Z |
| #31 | Add rain interpretation diagnostics | merged | `b16284fe889f2d89b4db03922544cec661b041a0` | 2026-09-25T21:22:00Z |
| #32 | Log withheld rain diagnostics | merged | `43e869da7fb4d1199fb1074d39b0648cc8a28115` | 2026-09-25T21:36:49Z |
| #33 | Fix transparent JMA pixels blocking dry/ending states | merged | `abbc724ff4cf8f4a1ac91b9451e4a2c92390f241` | 2026-09-27T07:25:34Z |
| #34 | Add forecast-frame rain diagnostics | merged | `b3aa42f4af3e71177c980c28d8fed6888449fe81` | 2026-09-27T08:26:27Z |
| #35 | Fix dry forecast boundary at cron tick | merged | `cce27a99441eda5c4e365e6a43e1d73f5c29042a` | 2026-09-27T09:29:08Z |
| #36 | Add today's latest delivered alerts | merged | `169687f70bba6751ebcb1275d0fc22025bca3fc4` | 2026-09-27T10:23:25Z |
| #37 | Confirm observed rain facts after three checks | merged | `bdd80a9fcacf9a52e669637ba154ca3d2665a43e` | 2026-09-27T14:01:20Z |
| #38 | Add severe rain forecast alert layer | merged | `0209250144e4823828a21e383d3e16f0779c3a8f` | 2026-09-27T14:17:23Z |
| #39 | Make rain notifications context-aware | merged | `5546d14114b325dbf08f1a56bf704eb3563b95fa` | 2026-09-27T14:39:48Z |
| #40 | Keep short rain gaps in the same episode | merged | `f313a57807625e7d52b8327b24c9b42affeb510b` | 2026-09-28T00:42:46Z |
| #41 | Keep rain check prompt and button together | merged | `541fb0efee0c012d1278b79427a07c2f63fa607f` | 2026-09-28T00:46:45Z |
| #42 | Refresh EmergencyAlert mobile design | merged | `8f089270f4b7129dc26191fcbda0e2c09b2ea924` | 2026-09-28T01:18:11Z |
| #43 | Lighten rain-blue visual theme | merged | `e2f1953e5c79150a4194051c6bf075dac9aa4634` | 2026-09-28T01:25:27Z |
| #44 | Lighten blue theme and move rain result above alerts | merged | `ec1a36d0e845a3325cdd3f214016e850f2217db3` | 2026-09-28T01:56:13Z |
| #45 | Restore visual hierarchy on light blue theme | merged | `fd3e947e8cfbf2a9ae321fa609880fe280145b89` | 2026-09-28T02:37:41Z |
| #46 | Brighten secondary text for clearer hierarchy | merged | `33dd975c25f1349cdddb9f74544ea0178208d08a` | 2026-09-28T02:46:49Z |
| #47 | Recognize verified JMA 20–30 mm/h PNG color | merged | `d5b55236272f7e66991085807097d42e19fa86bd` | 2026-09-28T03:14:44Z |
| #48 | Disambiguate duplicate notification labels with place names | merged | `52679eb38b4c2b7d66099fba4c1b96ae353cd873` | 2026-09-28T03:43:16Z |
| #49 | Refresh latest alerts at Tokyo midnight | merged | `016ae329333a3a823e5ac978bbdf82a116b6ddf6` | 2026-09-28T03:55:06Z |
| #50 | Keep confirmed rain internal instead of pushing it | merged | `5bc1fef04789de21dbc72845497cb72131baeabd` | 2026-09-28T04:02:51Z |
| #51 | Update project overview from code, DB, and production state | merged | `fb9cb07f113cbf261f18668a3c6378e38f7782ba` | 2026-09-28T04:22:33Z |
| #52 | Track rain confirmation independently of push delivery | merged | `e6ca196570dff62d67060e9b543cd550ebe13b03` | 2026-09-28T04:29:39Z |
| #53 | Restore rain-ending notification decision | merged | `aaddee5d3f3c1c4584c5914bfea95669b5ad17d5` | 2026-09-28T04:51:06Z |
| #54 | Add coordinate-based map location registration | merged | `d89eae23df95c39b04e71c6d88ef7746f6661d0d` | 2026-09-28T05:15:26Z |
| #55 | Show map preview for coordinate picker | merged | `49982078e21a9b630b4a7c60fffe4370f3df48de` | 2026-09-28T05:52:20Z |
| #56 | Overlay current JMA rain radar on map picker | merged | `3f128221d0721ebf2af3d3823506135dfe6839f0` | 2026-09-28T07:41:12Z |
| #57 | Suppress duplicate rain-ending alerts after transient rain | merged | `a1717e0f68ca8b926ae725195d7cb65643d9256d` | 2026-09-28T09:02:02Z |
| #58 | Reduce repeated rain-ending notifications | merged | `b79e743ed449d8c42d6ada42b04c9e551c6c7ba6` | 2026-09-28T22:11:24Z |
| #59 | Add nationwide heavy-rain scan proof | open | `0f5ec30e20bf53f470cdff621f31436a6d52a992` | 2026-10-16T00:48:24Z |
| #60 | docs: 美咲との気象・防災連携契約案（未実装） | open | `6d86d7a83ef17911abb5ebd57e190c690d08709d` | 2026-10-16T00:12:21Z |
| #61 | feat: LIVE JAPAN 生きている日本列島の体験試作 | open | `19fc21c247b934490dbc6f7c104dfc2cea233eb4` | 2026-10-16T06:51:44Z |
| #62 | test: measure real JMA Z4 stride-2 missed rain regions (read-only) | open | `e746d022179a99daa2d16b2d31542aaa41f95698` | 2026-10-16T21:13:32Z |
| #63 | WIP: MYアメふる通知履歴・実天気フィードバック・判定根拠（検証用） | open | `784173985f676dc7f06d7a81275750e0ad07464e` | 2026-10-21T06:54:15Z |
| #65 | Draft: MYアメふる通知フィードバック第1段階（既存Push変更なし） | merged | `3d214ffe6efde4b4a3a29baab93875acddedaf3f` | 2026-10-21T11:29:56Z |
| #66 | fix: iPhone通知履歴を最新2件だけ表示し、古い通知は展開式に | merged | `52e10294c2f10f14368ba31545c0362ad4f85c35` | 2026-10-21T11:37:41Z |
| #68 | feat: 通知履歴をタップで開く短いカードに改善 | merged | `0fb67d23199810a3b1634c964118d88a82b456ce` | 2026-10-21T22:54:25Z |
| #69 | feat: feedback observation summary | merged | `82afd04f7bfa636f7a1a3d70e37d5567d917d712` | 2026-10-22T00:02:00Z |
| #71 | feat: optional eyewitness observation time for rain notification feedback | merged | `d7efe03e23f4b8bbb0e95f1de701a08f8fb38223` | 2026-10-22T05:39:34Z |
| #72 | feat: reversible notification history screen reset without deleting DB rows | merged | `cec25ea8a0b7a596f91722b5b7b5c93d7630b15e` | 2026-10-22T08:25:49Z |
| #73 | fix: retained notification history stays viewable beyond seven days | open | `fb1d1a3f9f0cee3985fffa1831dc52b187c182b3` | 2026-10-22T23:31:22Z |
| #74 | fix: empty notification history guidance after archive | merged | `f95768b0ce31cfaa3d4c1da1d5a20b0a4d937507` | 2026-10-22T23:33:20Z |
| #75 | docs: アメふる全経緯・現状・次チャット向け総覧引継ぎ（2026-10-23） | merged | `cbd475b426a0cab75c325b29fa928048c374cb97` | 2026-10-22T23:51:33Z |
| #76 | [Research/Draft] Diagnose iPhone PWA feedback disappearance on resume | merged | `b641fb38a6341b56fa72af5abafb41634a04a1fb` | 2026-10-23T17:00:21Z |
| #77 | feat: enable PWA diagnostics from in-app toggle | merged | `c4521382847b9df0effcced360d3748dea7de533` | 2026-10-23T17:29:06Z |
| #78 | feat: read-only check of PWA push registration ownership | merged | `14294fbf960c5dd0bc38e81c96904faa194ab38f` | 2026-10-23T18:01:37Z |
| #79 | feat: safe opt-in repair of existing push subscription ownership | merged | `017d3f893e29c8fa0f3655716f9ef33d8fa32b77` | 2026-10-23T18:08:38Z |
| #80 | fix: stabilize anonymous auth client across PWA resume | merged | `cc49a7c789f2bb32642ce77e198df2b1b9d35cc2` | 2026-10-23T18:37:22Z |
| #81 | diagnostics: show presence of PWA auth storage key safely | merged | `61d9a8303b0004c77b13327ca1c759e20b5bf9ae` | 2026-10-23T18:49:47Z |
| #82 | diagnostics: distinguish missing Supabase key from storage-key mismatch | merged | `dc4aad7fb2332816d5c90c58b9cd4eaac77bc161` | 2026-10-23T18:54:37Z |
| #83 | diagnostics: compare Safari authenticated ID prefix without exposing tokens | merged | `1d2775ab26e9491b75488fa9589ced55c3b2af52` | 2026-10-23T19:13:43Z |
| #84 | docs: preserve PWA auth-loss code audit and investigation boundaries | merged | `730af73ecd9e8d15a03d39a54d0cdb5194671e12` | 2026-10-23T19:41:39Z |
| #85 | feat: opt-in local auth storage transition journal for iPhone PWA | merged | `1374fdb3c6f9fdce9778ca8bd3a271ddea57de31` | 2026-10-23T19:45:00Z |
| #86 | Add read-only storage key diagnostics | merged | `019cbbf62bb167f667e1cd5ac43903508864180f` | 2026-10-23T21:08:06Z |
| #87 | Persist opt-in auth key journal across PWA restarts | merged | `6beef3d20e7153ea212848fa57b75d6257cc4c07` | 2026-10-23T21:18:59Z |
| #88 | docs: 通常雨通知の見直し仕様と検証条件 | open | `7b4eddab9380af6b855fbfd654a6ae510517e779` | 2026-10-26T01:38:15Z |
| #89 | fix: 通常雨通知の重複抑制と5〜10mm連続予測判定 | merged | `0b057730aaf055b3a25f467e60f3d413b7f1290f` | 2026-10-26T01:45:26Z |
| #90 | docs: 通知過多対策の本番反映結果と残課題を総覧に追記 | merged | `e014009d9a669ef57c4c76185d27d490e10260c4` | 2026-10-26T01:49:09Z |
| #91 | feat: 30mm/h大雨通知を単一閾値に統一・通知アイコン導入 | merged | `926022d4d8fb849c6dd0e9c909499d87195831f9` | 2026-10-26T04:30:52Z |
| #92 | docs: アメふる精度最優先の開発順序を総覧へ登録 | merged | `210d708d31fe940afbccf0f82cf55ad02057daf0` | 2026-10-26T04:52:00Z |
| #93 | WIP: 通知重複防止・配信整合性の第1優先監査 | open | `a0a4cc891065a52333c7aaca8b93193d8cb7c2d9` | 2026-10-27T19:02:36Z |
| #94 | docs: 降るよ最優先の製品方針と研究所在を総覧へ | open | `9657b86fc02a76946dd2f5e2db1a3c8cdf658d77` | 2026-10-27T19:03:12Z |
| #95 | 設計: 前回通知を踏まえた雨接近メッセージ | open | `1e39976d58c78f287020956c800b356774209752` | 2026-10-27T19:08:37Z |
| #96 | 外部AIレビュー用の安全な静的ページ（プレビュー専用） | open | `f9fe24bf2f74c82096017b809c02e2d925b5db3f` | 2026-10-28T13:04:49Z |
| #97 | Preview only: 外部AIレビュー用の公開総覧 | open | `713eca9ebee4587f8653ac8a80a8ef99e07210cd` | 2026-10-28T13:14:12Z |
| #98 | 研究: 通知予測と実況の自動答え合わせ基盤 設計 | open | `79b4bae479f9b39f48d9fbf0d1745944a3442804` | 2026-10-28T16:57:35Z |
| #99 | 通知予測の本番記録とレーダー実況の自動照合を追加 | merged | `626c66338dbb81f8ea1b4ccc1bb7487b89a31cf8` | 2026-10-29T02:29:53Z |
| #100 | 通知地点の半径1km予測・実況画像を独立保存 | merged | `4b0cd60ba63b77bd7241520d2024cda7e1f15792` | 2026-10-29T02:51:11Z |
| #101 | 点・面・併用の雨判定をシャドー比較 | merged | `87320a16e3f9f04884a3cc2591ab47b43a3c230b` | 2026-10-29T03:28:30Z |
| #102 | 開発者専用の雨判定比較ラボを追加 | merged | `128791dc03bb3e3d8bd7f4698fc275a1017e7a14` | 2026-10-29T04:06:58Z |
| #103 | 実通知538・539の監査と、不一致パターン・具体的理由の表示 | merged | `c23715472dfe8733adddbdcac91d6aa9d7d0b58a` | 2026-10-29T07:34:10Z |
| #104 | 雨なし現況で継続中の接近予測を再通知しない・購読別の送信権を永続化 | merged | `03ba9cc8d5209ea281b7d5409d91d6dd79606a9d` | 2026-10-29T08:07:51Z |
| #105 | 予測通知の初期移行で直前の解消確認を正しく引き継ぐ | merged | `326f6d92485e0e158afcd62db5b37131e11dfc51` | 2026-10-29T08:23:10Z |
| #107 | chore: 読み取り専用の開発忘れ物検出（両プロジェクト共通方式） | merged | `bd03ccc3b96855cfbba2b74409668ce206964f5c` | 2026-10-31T20:12:51Z |
| #108 | 大雨通知をエピソード1回に制限し、30mm/h自動評価を追加 | merged | `9970fad666c6d863c8a9cf17044e141b85bb2596` | 2026-10-31T10:01:58Z |
| #109 | 研究用: 大雨予測の継続性判定（通知ロジック非接続） | open | `2a733283299876a2a6ab482833f4190f477629c3` | 2026-11-02T16:18:54Z |
| #110 | docs: 2026-11-01棚卸し・調査結果を台帳へ保存 | merged | `b2ddc796abf2834b549f2c1056d204747e818535` | 2026-10-31T21:24:23Z |
| #111 | docs: 旧監査ブランチの追加調査を台帳へ記録 | merged | `5b1d48d44666ccee5e845bb5cf0689379c42bd8d` | 2026-10-31T21:28:05Z |
| #112 | docs: 未整理ブランチの保全・照合・整理候補を分類 | merged | `aee1b209c7f9dcc1e5803ec912ac72960d8fa237` | 2026-10-31T21:31:02Z |
| #113 | docs: 旧ブランチとmainの機能単位照合を記録 | merged | `566a02c5d5232ab4d47d310e8866de71c142074d` | 2026-10-31T21:40:21Z |
| #114 | docs: 旧実験コードのmain照合記録 | merged | `35727866365a69ce55aaa26313accdf019691ad8` | 2026-10-31T23:06:44Z |
| #115 | docs: 旧テスト・計測コードのmain照合を記録 | merged | `56cccb600dff30c43bc362140c28b31e5272c047` | 2026-10-31T23:11:15Z |
| #116 | docs: 開発台帳に旧テスト照合記録を追加 | merged | `8854cb0c96d77d6c1d7a26378ad7be24c22bf585` | 2026-10-31T23:13:55Z |
| #117 | docs: 現行処理経路と旧実験の追加照合 | merged | `aebac8a57a5dd0202ff4e5780d397d91c090cee3` | 2026-10-31T23:33:38Z |
| #118 | Run read-only development inventory daily at 10:17 JST | merged | `fed609ad6778c8214a7a7bdd43fb84cce4e73298` | 2026-10-31T23:45:29Z |
| #119 | Correct main overview inventory status and daily schedule | merged | `a0fa21fa71c7ef2ae19dbc201a121445470afebc` | 2026-10-31T23:49:08Z |
| #120 | Add concise development operations index linked from ledger | merged | `3eb68f2de6e08348f4896548b9ead204f4a02a74` | 2026-10-31T23:57:47Z |
| #121 | Document inventory delta review and ledger update procedure | merged | `f692324806ded5ce7945f3630be70e083df08b88` | 2026-11-01T00:01:32Z |
| #122 | Generate daily read-only inventory delta and ledger update candidates | merged | `d1e2f50c677432a42852e0c03ccd05d4f3353f31` | 2026-11-01T00:04:39Z |
| #123 | Allow read-only access to previous inventory Actions artifacts | merged | `ba96859f6486975e40e4ee9eb67e48b5210e5280` | 2026-11-01T04:57:32Z |
| #124 | Preserve daily inventory when prior artifact returns HTTP 401 | merged | `d1a53b526f16c838c6a72ee24ffa7d8b3c495459` | 2026-11-01T05:01:47Z |
| #125 | Diagnose HTTP 401 during inventory artifact comparison | merged | `112eb50002512097281e59fca830caf1b7ec651b` | 2026-11-01T05:18:58Z |
| #126 | Inventory phase 2: read-only triage and ledger review proposals | merged | `ae828fb24b911bfa22e84fc057b0cb6b17902020` | 2026-11-01T05:35:43Z |
| #127 | Fix malformed JSON and markdown in inventory triage artifacts | merged | `0cb3954f8558cab23ab0dcf2d9c29c77dcd46acc` | 2026-11-01T09:46:15Z |
| #128 | Inventory phase 3: use PR metadata for review-only case hints | merged | `44d3fc79beb82518fb70917603214aa51aa39323` | 2026-11-01T12:59:25Z |
| #129 | Inventory phase 3: bounded PR file evidence and maintenance triage | merged | `93caab4a85c511a9793d5720beb8164c92e5fe68` | 2026-11-01T13:07:40Z |
| #130 | Phase 4: establish safe ledger automation boundaries | merged | `55f2f23cb622f4f23d9239b6297bda54b8aa5948` | 2026-11-01T14:51:31Z |
| #131 | Phase 4: scheduled review-only ledger update PRs | merged | `aa4937ca3b0dbf48aa7aff13642113b11fffa386` | 2026-11-01T14:54:28Z |
| #132 | Fix ledger facts table columns before first scheduled run | merged | `072ddf684b21c2a9e4f10fc0aefd93a75f7c70b3` | 2026-11-01T14:57:31Z |
| #133 | Event-driven factual ledger proposals on PR changes and main updates | merged | `6d1d873258c7d8a964b6f6aada2aac2c5fbfe26e` | 2026-11-01T15:12:22Z |
| #134 | Add fail-closed checks before ledger automation writes | merged | `ca36d09279b46518c1b4f97868927e4b4b2dad2f` | 2026-11-01T22:46:24Z |
| #135 | Add diagnostic artifact and explicit permission error for ledger automation | merged | `55403d4a586f4da5af06eab9732551d171f1550b` | 2026-11-01T23:22:08Z |
| #136 | Fix inventory CI AttributeError when branch SHA is a string | merged | `19177b8c39ffc8d007b066e175be0d71afd6e760` | 2026-11-02T01:57:31Z |
| #137 | Add fail-closed PR promotion policy (review only) | merged | `31afe968045e5c5716b8f327e49d6c546e34a601` | 2026-11-02T03:59:53Z |
| #138 | Run review-only promotion classification on PR updates | merged | `295c8df8744e462c07a0bffc080eca989a83689f` | 2026-11-02T04:05:22Z |
| #139 | Add open PR review handoff report to existing inventory | merged | `17a65523bbffa4482aad4944901c0cfa9cd067fe` | 2026-11-02T04:44:15Z |
| #140 | Show human approval route for every open PR in inventory | merged | `35f95175deacbbbe5fe0fa28d9ab56f8bc10f004` | 2026-11-02T04:49:54Z |
| #141 | Prepare conservative Vercel build reduction (not enabled) | merged | `ddc8db8c4d74c47eb2287c43f687f08c77d1bb55` | 2026-11-02T11:43:10Z |
| #142 | Define full inventory, ledger and main index completion gates | merged | `11d491a12d25706a6b27182ecf5ca37b8539d8f3` | 2026-11-02T15:54:54Z |
| #143 | Complete reviewed ledger and main operations-index fact proposals | merged | `88d196dc952cb4b1d86c7ae40cf3ce3386043ec5` | 2026-11-02T16:05:01Z |
| #145 | fix: avoid proposal branch collisions on GitHub Actions reruns | merged | `73ca67612e27f6413a7f5a5c33a9c2620c8be144` | 2026-11-02T16:21:06Z |
<!-- INVENTORY_FACTS_END -->


### 2026-12-27 #517：全国町丁目の共通地理判定（接続準備、#512子工程）
- [#517](https://github.com/miyazaki1016/emergencyalert/issues/517) [着手前照合 52090327985](https://github.com/miyazaki1016/emergencyalert/actions/runs/52090327985) REVIEW_RECORDED・confirmed。既存 #59 の町境界リング型・検証・point-in-ringとTopoJSON proof のdelta/reverse/stitchを継承 (`lib/geography/townBoundaryGeometry.ts`, `townBoundaryLookup.ts`)。旧Node manifest gate の独立inventory・hash方針をブラウザWebCrypto・版付き自治体ファイルに適合。初版の東京都ABR・既存画面の実データ経路は変更なし。
- [#516 独立QA 初版](https://github.com/miyazaki1016/emergencyalert/issues/516#issuecomment-8117085493) → [v2再QA](https://github.com/miyazaki1016/emergencyalert/issues/516#issuecomment-8117413899)：Muse固定 `a69072aa495912c7ba58b2bbee23a8f2984a650d`、1,897ファイル/231,668形状/UNKNOWN298の実体整合。緯度経度invalid=0、整数グリッドinvalid=1（15108角田浜、修正待ち）。原47ZIPのメタデータ一致、原ファイル再取得なし。浜松新旧境界の実空間対応は未検証。
- 接続側の隔離Vitest7件・厳密tsc PASS。独立QA用の仮bbox index（公開用ではない）とv2実体1,897ファイルをTSで全231,668形状デコード、エラー0、塩浜1/2の公開形状内点と共有境界で個別名/塩浜付近PASS。新しい全国データの配布URLは未有効。GPS生座標を逆引きAPIに送らない、自治体IDのGETだけ（閲覧地域は同一ホストに伝わる）。欠損/無名/曖昧/ハッシュ不一致はUNKNOWN。境界からGPS精度＋50m、同一自治体の丁目枝番のみ丸め、衝突や別自治体の曖昧はUNKNOWN。圧縮・展開サイズを上限と一致確認。緯度経度の投影誤差・JGD2011/WGS84の対応・現行N03コードの厳密な空間照合・スマホ実機は未確認。
- 実装保存HEAD `bef6fd41461e36b94073d0df399c0966013ae224` の後続台帳コミットで最新CIを再確認。最終資材の再QA全合格後、固定版・独立対象自治体inventory・現行区名対応を採用するPreview資材の配布経路を検証し、トップのGPS名表示に接続する。既存MY/通知/雨判定/事案/Storage/mainは変更しない。実機/Muse監査/本番投入承認と区分。


### 2026-12-27 #517：v3最終資材のPreview接続
- [#516 v3合格](https://github.com/miyazaki1016/emergencyalert/issues/516#issuecomment-8117642057) 固定SHA `3a33dd320d524fb5f7bcebb6873657de1cdddd86`、全231,668形状を整数グリッド/緯度経度で検証し両方invalid0、1,897全SHA・UNKNOWN298一致。v2→v3の3自治体のみ差分、名前/コード保持。元47 ZIPは再取得なし、原地形への誤差・現行行政区との空間検証・実機未確認。
- 独立Previewのビルド時だけ自己管理GitHub固定版ZIP（26,318,276B、SHA `17c6a698ba4f70057e7002220463b34638320b4ed1938eaaa98dca9c38822ecc`）を取得し、検証済み配布物・独立取得済み1,897コード集合SHA・各ファイルSHA/サイズを照合し同一オリジン静的ファイルとして配置。実行時にGitHub/e-Stat・外部逆引きAPIへ問い合わせない。`scripts/prepare-home-town-preview.mjs` は本番と他ブランチでは何もしない。Preview以外は東京ABR参考表示維持。固定 index SHA `d2973d7197d3f40c649b12525a167a05d292eb16e252df5bfdfad3d1a1938b3a`、476,082B、GPS取得時に遅延ロードしブラウザで照合。候補自治体コードGETのみ。2020統計境界の参考地名であり、浜松旧新区は区名を断定せず市名まで。不明時は推定表示せずGPS青点は維持。
- ローカル実物ZIPからビルド資材作成PASS、全1,897ファイルのTSデコードと塩浜1/2内点・境界上で実データ同一オリジン相当fetch/ハッシュ照合・「付近」表示PASS。実装HEAD `74e4d83538e8f6a10455648cfc24a7f17dc5e189`、最新CI・Vercel Preview READY/実配信・実機を別確認する。既存本番Storage/N03/main/通知/事案/SNSへの変更なし。

### 2026-12-27 #512 / #517：Muse監査のPreview修正
- 21:32 JSTの条件付き合格（本番不可）を受領。既存 #512 / #517 の確定合格・原本一致、main `2602ef79b70cb6405298096e7e1552f8031672d0`、Draft #513 `edeae8ee7f14c9fdc404e89eab9ef19992a281a1` を確認して同じ表示検証の範囲で継続。VISION-001/005、警報・実データ優先、表示専用の原則を維持。
- 新トップ限定の区域別警報マーカーは見える20px高の雨雪表示を維持し透明44×44px以上の当たり判定に変更。同一区域の全警報は同一ポップアップへ。ARIAラベルは区域名＋全種別。近接区域の重なりはズーム・一覧でも確認。旧地図の緊急face/bandは変更しない。
- 浜松旧7区は町名まで推定表示せず厳密に「静岡県浜松市」のみ（2020境界、現行区未照合）。既存の不明・精度・曖昧境界拒否後に適用。新規fixtureで7旧区、境界、欠損・無名・粗精度拒否を検証。v3実物全1,897ファイル231,668形状再デコード、公開データ由来の旧7区の各内点で市名のみ、塩浜1/2・共有境界と範囲外の再検証PASS。隔離Vitest8件PASS。
- 気象解説・短時間大雪の本文未接続を明記し、現行公式発表詳細へのリンクを残す。動画は未接続（危険時停止・表示専用登録の通知OFF・既存設定不変・実iPhoneは別受入）。本番ビルド時に同名ブランチ・存在しないローカルarchive指定でも資材スクリプトがexit0・作業ディレクトリ無変更を隔離実測。実機・最新CI・Previewでの実画面は別途確認する。本番/Storage/main/DB/通知/SNS変更なし。

### 2026-12-28 #518：表示専用地点登録・既存MY共用の隔離検証、#512実機指摘修正
- Museの再監査：Draft #513 HEAD `d698423c0afa2fff38876aac66cda721c879921a` はPreview検証合格、main/本番投入不可。#518 [着手前照合 52212004274](https://github.com/miyazaki1016/emergencyalert/actions/runs/52212004274) REVIEW_RECORDED・confirmed、本文・判断記録一致、preflight/publish成功。VISION-001/002/019/020、既存#512/#517のGPS・MY表示の続き。既存本番停止・通知設定は勝手に変更しない。
- 本番watch_targetsスキーマのみ読取照合：両フラグdefault true、owner限定RLS、位置重複のunique制約・非内部triggerなし。既存MYは50m以内を登録済として新規INSERTせず、追加時両フラグtrue、見張り切替はenabledのみ。watch-rainはenabled=trueを対象、通知判定はnotifications_enabledを照合。したがって表示専用地点は両falseで新規保存、同地点の既存設定をいかなる登録意図でも変えない。明示的通知ON操作は別受入（既存enabledだけの切替では通知ONにならない）。
- `docs/sql/home-place-registration-518.sql` は隔離試験用候補、migrationではなく未適用。既存50m判定を継承し、同一本人のDISPLAY_ONLY/START_WATCHをadvisory transaction lockで直列化、SECURITY INVOKER/本人RLS・入力検証・既存行を更新しない・匿名拒否。旧MY直INSERTをまだ置き換えていないため、両入口の同時実登録の安全は接続後に再受入。本番ルートは公開承認まで404。新UIでは本番MYを読まない/書かない。GPSから仮登録して画面内だけ保持し、明示的に通知OFF、再読込で仮登録が消える旨を表示。実DBに見せかけない。
- 11:52 JST 所有者の実iPhoneスクショで参考町名・GPS精度表示と青点が表示されたことを確認（処理秒数は未計測）。MY未取得の説明不足、地図が広すぎる、閉じるとGPSモードがリセットの指摘。新トップ限定にMY本番未接続明記、初期ズーム7→13・最大16、地点再中央化、登録地点も青点、警報区域以外の地点予報と誤認しない注記。現在地モードだけ同一オリジンlocalStorageへ記録し再表示時に新しいGPSを取得する。座標・精度・時刻は保存しない。全国/MY選択・許可拒否で解除、ストレージ不可なら記憶しない。新しいPreviewのiPhone再開・ズーム動作は未確認。
- 隔離Vitest13件、PGlite実SQLの認証/RLS・既存3種フラグ不変・重複・入力検証・本人分離・新規表示専用両OFF/明示見張り両ONのテストPASS。CIの隔離Postgresで別コネクション16同時登録・8回再利用試験を追加（最新CI確認前）。本番DB/Storage/main/通知/雨判定/事案/SNS/既存MYページは変更しない。残：本番同一オリジンの共用RPC・既存MY明示通知ON入口・本番route/資材の公開承認・実iPhone・最新CI・Muse監査・警報鮮度/解説/動画。

- 11:55 JST 所有者実iPhone：同じ時刻カードが2回出る。前Previewの実公開GETを12/28 11:56 JSTに照合、基準11:50 JST・detail5 + extended11、5時刻が重複。原因は新トップhomeRainSummaryが両配列の同時刻を別々に並べていたこと。時刻単位でまとめ、自治体コードごとに保存階級の最大値を採る（既存all-band地図と同じ）。未取得・部分欠測・更新待ちを保持、予報本体変更なし。fixture6件PASS、実配信データ16入力→11時刻カード、全11時刻地図の自治体数/最大階級とローカル一致。最新CI・新Preview実機は別確認。

- 11:57–11:59 JST 所有者「ここに全部並べたら、わけわかんなくなる」「デザインは最初のモックのほうがよかったかな」「細かい説明は詳細のところに入れて」。旧モックv2の実HTML/CSS（濃紺ヘッダー、簡潔な白カード、余白、警報例内訳、空の小カード）を再確認し、実データ接続の新トップにその情報階層を再利用。全国/MY・時刻カードは要約（最大階級と30mm/h以上の全自治体数を明確に区別）、全自治体名は詳細。GPS成功は地名・精度・時刻のみ目立たせ、出典・取得方法、MY検証条件、予報地図の解説、警報区域内訳、空の注記を開閉式詳細へ。未取得・安全/解除未確認・緊急情報は畳まない。新トップだけ凡例・時刻・リンクのコントラスト修正、優先警報を上部に。既存本番ルートの変更なし。隔離TSX変換と19件Vitest PASS、CI隔離SQL fixtureのcluster共通role衝突を修正（PGlite再確認PASS）、最新CIとPreview実機は別受入。

### 2026-12-28 #512：所有者指定のv13平常・警報2画面構成とGPS／検索登録入口
- 12:52–12:55 JST 所有者決定：v13モックの2画面で実装。地域登録カードからGPS・住所/地名/施設検索。[#512更新後着手前照合 52220583156](https://github.com/miyazaki1016/emergencyalert/actions/runs/52220583156) REVIEW_RECORDED/confirmed、preflight・publish success、本文と判断記録再取得一致、main `2602ef79b70cb6405298096e7e1552f8031672d0`。VISION-001/005/021と#518の通知分離方針を継承。
- Draft #513 の既存実データ・地図・GPS・町名・仮登録・雨予報を再利用。全国/MY、警報・雨・雪タブ、分類別警報、GPS・検索登録、暮らし4分類、景色カード、空の予定、下部ナビ。雪量・生活影響は未接続/未取得（現況や異常なしではない）。既存searchPlacesを明示検索にだけ使用、結果を選択して画面内の仮登録、通知/見張りOFFと既存行不変。GPSと検索結果の座標は区別、GPS座標は逆引き外部送信なし。検索文字列は既存検索先へ送信。警報時/読取失敗・古い読取時は景色カード非描画、無音動画も停止。景色は再現・演出、天体日時/地点未計算。VIIRSは蓄積値。最新警報配信の独立鮮度確認はまだ未接続のため、保存警報なしを安全・解除とは表示しない。現行本番、main、DB、通知、Storageは未変更。
- Previewの検索先・動画URL、iPhone表示・GPS・検索・仮登録、本番連携/認証、CIとMuse監査は別途検証する。
