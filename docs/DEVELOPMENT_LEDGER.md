# アメふる 開発台帳

[総覧に戻る](PROJECT_OVERVIEW.md) · [旧台帳・全文保存版](https://github.com/miyazaki1016/emergencyalert/blob/9d47267330929aa4c2142bdd0c829185fe022d18/docs/DEVELOPMENT_LEDGER.md) · [旧運用索引・全文保存版](https://github.com/miyazaki1016/emergencyalert/blob/9d47267330929aa4c2142bdd0c829185fe022d18/docs/DEVELOPMENT_OPERATIONS_INDEX.md)

**案件の状態・担当・次の一手を更新する場所はここ。** 状態を変える際は、確認日・PRやブランチ・該当ファイル・検証証拠を残す。main、本番、実機は別々に判定する。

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
| #1 | Verify seven JMA PNG bands; withdraw unsupported yellow mapping | merged | `891318d7026f1c90209341a48c38ec8df0d879e8` | 2026-11-24T09:12:34Z |
| #2 | feat: add PWA foundation for iPhone and Android | merged | `3618081f7307ad4690021a345e72411bb41c9cbc` | 2026-11-24T09:12:40Z |
| #3 | fix: add PWA install icons | merged | `bb6c7ae27a4bf1cbb6e1e0d60f9c1630f9f6080f` | 2026-11-24T09:12:43Z |
| #4 | fix: improve Japanese address search normalization | merged | `9f6b368065bd575bb4c9de753b40bad8cd1ae2d3` | 2026-11-24T09:12:47Z |
| #5 | feat: support Japanese street address search | merged | `48f712e77622b5a4969fb8eb6ad8629e4e7b9a13` | 2026-11-24T09:12:39Z |
| #6 | feat: allow deleting watch targets | merged | `a2c4c5970436745d8fef1ce2cefe64b2984e2d3a` | 2026-11-24T09:12:36Z |
| #7 | fix: route Japanese numeric addresses to address normalizer | merged | `1896f541792a3bffa860d66cc02413e27b50346d` | 2026-11-24T09:12:45Z |
| #8 | feat: add web push subscription flow | merged | `8b845d1d4cd51dec313abf5d27c21ac501a66a9c` | 2026-11-24T09:13:01Z |
| #9 | feat: make watch ON/OFF state visually clear | merged | `1b5649b6d7a57d501b2d4f57f600f6ab45d69c27` | 2026-11-24T09:13:03Z |
| #10 | chore: add authenticated push test button | merged | `9ea4e2e986a4864a25f8d713593ce685483b148b` | 2026-11-24T09:12:49Z |
| #11 | fix: avoid false push test failure status | merged | `55c57d4d2a83d53ec341bc176a2638ad826abd10` | 2026-11-24T09:13:10Z |
| #12 | test: cover actionable rain notification boundary | merged | `2f7c0aa1109a5a81cc404d8bb69c3a98ff3fd2de` | 2026-11-25T04:47:04Z |
| #13 | test: cover watch-rain notification decision | merged | `9ef39b430206d362852116d7cab9c2daa9f8c897` | 2026-11-25T04:47:08Z |
| #14 | chore: remove temporary push test UI | merged | `604eeeab1ef39e701a7c133613bb8ff10b7224b5` | 2026-11-24T09:12:51Z |
| #15 | fix: resubscribe when VAPID key changes | merged | `9f182608fb0dfe8dc56129f8938bb745cb893ec2` | 2026-11-24T09:13:12Z |
| #16 | chore: source-control production watch-rain | merged | `0aac1241eb6852512f6a03b788f4d85df14e9881` | 2026-11-24T09:12:53Z |
| #17 | refactor: test production watch notification decision | merged | `d1146ef7a2a82685f519d7f69d60cebac325db9f` | 2026-11-24T09:13:16Z |
| #18 | fix: clear place search after registration | merged | `e5408f5823004ab67f4d0a191d052d8131fe2a0a` | 2026-11-24T09:13:05Z |
| #19 | docs: define living emergency and laundry alert direction | merged | `80d09c1bcd31ff5c5c3fb82daead0bd92220cde5` | 2026-11-24T09:12:55Z |
| #20 | feat: add early rain forecast provider | merged | `03e4d17c5ed6660517b7c970ff0bceeb4ab42c31` | 2026-11-24T09:12:59Z |
| #21 | feat: expose early rain forecast prototype API | closed | `6dca8cedc99d2e468cc1d1bbf86a03f1f82bb739` | 2026-09-24T15:51:44Z |
| #22 | fix: clear place search UI after registration | merged | `0c6e8e182d78c9dda143ce4dfed807a0b0291aea` | 2026-11-24T09:13:08Z |
| #23 | feat: expose early rain forecast prototype API | merged | `99df471a5c30908e4925def8a2463ff37af6dff2` | 2026-11-24T09:12:57Z |
| #24 | test: cover early rain prototype API | merged | `0d9bea1c83478b525faddc73628e320bb430f1ae` | 2026-11-24T09:13:18Z |
| #25 | test: verify live JMA early rain data in CI | open | `55174d5c0de802fa06ada23b6ce77aab8840bf6a` | 2026-09-24T23:49:53Z |
| #26 | Use targetTimes member in JMA early forecast tile URL | merged | `3e21ed4d4dacb2cc4827a9560f407a81fee8e273` | 2026-11-24T09:13:13Z |
| #27 | Restore push notification status after reopening app | merged | `c4559c3d7037081cf468f0a34ac6f1e3b7d87ab1` | 2026-11-25T04:46:22Z |
| #28 | Refine persistent light-rain notification boundary | merged | `46b2540bcc07f94909554598857c04a77b7e5d4f` | 2026-11-25T04:45:37Z |
| #29 | Prevent duplicate watch target registration | merged | `9e6fbd0bb0f4f7d2a09777029d4ae9df2c6d3126` | 2026-11-25T04:45:43Z |
| #30 | Deduplicate place search results | merged | `c4182df79a20538e5671d4c6f5ee82172657cbec` | 2026-11-25T04:43:06Z |
| #31 | Add rain interpretation diagnostics | merged | `b16284fe889f2d89b4db03922544cec661b041a0` | 2026-11-25T04:37:26Z |
| #32 | Log withheld rain diagnostics | merged | `43e869da7fb4d1199fb1074d39b0648cc8a28115` | 2026-11-25T04:37:22Z |
| #33 | Fix transparent JMA pixels blocking dry/ending states | merged | `abbc724ff4cf8f4a1ac91b9451e4a2c92390f241` | 2026-11-25T04:44:52Z |
| #34 | Add forecast-frame rain diagnostics | merged | `b3aa42f4af3e71177c980c28d8fed6888449fe81` | 2026-11-25T04:38:07Z |
| #35 | Fix dry forecast boundary at cron tick | merged | `cce27a99441eda5c4e365e6a43e1d73f5c29042a` | 2026-11-25T04:43:13Z |
| #36 | Add today's latest delivered alerts | merged | `169687f70bba6751ebcb1275d0fc22025bca3fc4` | 2026-11-25T04:42:52Z |
| #37 | Confirm observed rain facts after three checks | merged | `bdd80a9fcacf9a52e669637ba154ca3d2665a43e` | 2026-11-25T04:40:06Z |
| #38 | Add severe rain forecast alert layer | merged | `0209250144e4823828a21e383d3e16f0779c3a8f` | 2026-11-25T04:42:39Z |
| #39 | Make rain notifications context-aware | merged | `5546d14114b325dbf08f1a56bf704eb3563b95fa` | 2026-11-25T04:45:33Z |
| #40 | Keep short rain gaps in the same episode | merged | `f313a57807625e7d52b8327b24c9b42affeb510b` | 2026-11-25T04:42:32Z |
| #41 | Keep rain check prompt and button together | merged | `541fb0efee0c012d1278b79427a07c2f63fa607f` | 2026-11-25T04:44:55Z |
| #42 | Refresh EmergencyAlert mobile design | merged | `8f089270f4b7129dc26191fcbda0e2c09b2ea924` | 2026-11-25T04:37:45Z |
| #43 | Lighten rain-blue visual theme | merged | `e2f1953e5c79150a4194051c6bf075dac9aa4634` | 2026-11-25T04:37:42Z |
| #44 | Lighten blue theme and move rain result above alerts | merged | `ec1a36d0e845a3325cdd3f214016e850f2217db3` | 2026-11-25T04:37:39Z |
| #45 | Restore visual hierarchy on light blue theme | merged | `fd3e947e8cfbf2a9ae321fa609880fe280145b89` | 2026-11-25T04:37:49Z |
| #46 | Brighten secondary text for clearer hierarchy | merged | `33dd975c25f1349cdddb9f74544ea0178208d08a` | 2026-11-25T04:37:53Z |
| #47 | Recognize verified JMA 20–30 mm/h PNG color | merged | `d5b55236272f7e66991085807097d42e19fa86bd` | 2026-11-25T04:44:45Z |
| #48 | Disambiguate duplicate notification labels with place names | merged | `52679eb38b4c2b7d66099fba4c1b96ae353cd873` | 2026-11-25T04:43:10Z |
| #49 | Refresh latest alerts at Tokyo midnight | merged | `016ae329333a3a823e5ac978bbdf82a116b6ddf6` | 2026-11-25T04:46:18Z |
| #50 | Keep confirmed rain internal instead of pushing it | merged | `5bc1fef04789de21dbc72845497cb72131baeabd` | 2026-11-25T04:46:40Z |
| #51 | Update project overview from code, DB, and production state | merged | `fb9cb07f113cbf261f18668a3c6378e38f7782ba` | 2026-11-25T04:39:47Z |
| #52 | Track rain confirmation independently of push delivery | merged | `e6ca196570dff62d67060e9b543cd550ebe13b03` | 2026-11-25T04:43:41Z |
| #53 | Restore rain-ending notification decision | merged | `aaddee5d3f3c1c4584c5914bfea95669b5ad17d5` | 2026-11-25T04:46:25Z |
| #54 | Add coordinate-based map location registration | merged | `d89eae23df95c39b04e71c6d88ef7746f6661d0d` | 2026-11-25T04:41:47Z |
| #55 | Show map preview for coordinate picker | merged | `49982078e21a9b630b4a7c60fffe4370f3df48de` | 2026-11-25T04:42:46Z |
| #56 | Overlay current JMA rain radar on map picker | merged | `3f128221d0721ebf2af3d3823506135dfe6839f0` | 2026-11-25T04:42:29Z |
| #57 | Suppress duplicate rain-ending alerts after transient rain | merged | `a1717e0f68ca8b926ae725195d7cb65643d9256d` | 2026-11-25T04:45:47Z |
| #58 | Reduce repeated rain-ending notifications | merged | `b79e743ed449d8c42d6ada42b04c9e551c6c7ba6` | 2026-11-25T04:45:51Z |
| #59 | Add nationwide heavy-rain scan proof | open | `0f5ec30e20bf53f470cdff621f31436a6d52a992` | 2026-10-16T00:48:24Z |
| #60 | docs: 美咲との気象・防災連携契約案（未実装） | open | `6d86d7a83ef17911abb5ebd57e190c690d08709d` | 2026-10-16T00:12:21Z |
| #61 | feat: LIVE JAPAN 生きている日本列島の体験試作 | open | `19fc21c247b934490dbc6f7c104dfc2cea233eb4` | 2026-10-16T06:51:44Z |
| #62 | test: measure real JMA Z4 stride-2 missed rain regions (read-only) | closed | `e746d022179a99daa2d16b2d31542aaa41f95698` | 2026-11-27T09:31:24Z |
| #63 | WIP: MYアメふる通知履歴・実天気フィードバック・判定根拠（検証用） | open | `784173985f676dc7f06d7a81275750e0ad07464e` | 2026-10-21T06:54:15Z |
| #65 | Draft: MYアメふる通知フィードバック第1段階（既存Push変更なし） | merged | `3d214ffe6efde4b4a3a29baab93875acddedaf3f` | 2026-11-25T04:42:25Z |
| #66 | fix: iPhone通知履歴を最新2件だけ表示し、古い通知は展開式に | merged | `52e10294c2f10f14368ba31545c0362ad4f85c35` | 2026-11-25T04:43:17Z |
| #68 | feat: 通知履歴をタップで開く短いカードに改善 | merged | `0fb67d23199810a3b1634c964118d88a82b456ce` | 2026-11-25T04:40:20Z |
| #69 | feat: feedback observation summary | merged | `82afd04f7bfa636f7a1a3d70e37d5567d917d712` | 2026-11-25T04:40:27Z |
| #71 | feat: optional eyewitness observation time for rain notification feedback | merged | `d7efe03e23f4b8bbb0e95f1de701a08f8fb38223` | 2026-11-25T04:40:31Z |
| #72 | feat: reversible notification history screen reset without deleting DB rows | merged | `cec25ea8a0b7a596f91722b5b7b5c93d7630b15e` | 2026-11-25T04:40:24Z |
| #73 | fix: retained notification history stays viewable beyond seven days | open | `fb1d1a3f9f0cee3985fffa1831dc52b187c182b3` | 2026-10-22T23:31:22Z |
| #74 | fix: empty notification history guidance after archive | merged | `f95768b0ce31cfaa3d4c1da1d5a20b0a4d937507` | 2026-11-25T04:43:20Z |
| #75 | docs: アメふる全経緯・現状・次チャット向け総覧引継ぎ（2026-10-23） | merged | `cbd475b426a0cab75c325b29fa928048c374cb97` | 2026-11-25T04:38:25Z |
| #76 | [Research/Draft] Diagnose iPhone PWA feedback disappearance on resume | merged | `b641fb38a6341b56fa72af5abafb41634a04a1fb` | 2026-11-25T04:46:53Z |
| #77 | feat: enable PWA diagnostics from in-app toggle | merged | `c4521382847b9df0effcced360d3748dea7de533` | 2026-11-25T04:42:59Z |
| #78 | feat: read-only check of PWA push registration ownership | merged | `14294fbf960c5dd0bc38e81c96904faa194ab38f` | 2026-11-25T04:42:56Z |
| #79 | feat: safe opt-in repair of existing push subscription ownership | merged | `017d3f893e29c8fa0f3655716f9ef33d8fa32b77` | 2026-11-25T04:43:03Z |
| #80 | fix: stabilize anonymous auth client across PWA resume | merged | `cc49a7c789f2bb32642ce77e198df2b1b9d35cc2` | 2026-11-25T04:46:36Z |
| #81 | diagnostics: show presence of PWA auth storage key safely | merged | `61d9a8303b0004c77b13327ca1c759e20b5bf9ae` | 2026-11-25T04:39:55Z |
| #82 | diagnostics: distinguish missing Supabase key from storage-key mismatch | merged | `dc4aad7fb2332816d5c90c58b9cd4eaac77bc161` | 2026-11-25T04:38:10Z |
| #83 | diagnostics: compare Safari authenticated ID prefix without exposing tokens | merged | `1d2775ab26e9491b75488fa9589ced55c3b2af52` | 2026-11-25T04:40:14Z |
| #84 | docs: preserve PWA auth-loss code audit and investigation boundaries | merged | `730af73ecd9e8d15a03d39a54d0cdb5194671e12` | 2026-11-25T04:38:28Z |
| #85 | feat: opt-in local auth storage transition journal for iPhone PWA | merged | `1374fdb3c6f9fdce9778ca8bd3a271ddea57de31` | 2026-11-25T04:42:12Z |
| #86 | Add read-only storage key diagnostics | merged | `019cbbf62bb167f667e1cd5ac43903508864180f` | 2026-11-25T04:38:18Z |
| #87 | Persist opt-in auth key journal across PWA restarts | merged | `6beef3d20e7153ea212848fa57b75d6257cc4c07` | 2026-11-25T04:38:14Z |
| #88 | docs: 通常雨通知の見直し仕様と検証条件 | open | `7b4eddab9380af6b855fbfd654a6ae510517e779` | 2026-10-26T01:38:15Z |
| #89 | fix: 通常雨通知の重複抑制と5〜10mm連続予測判定 | merged | `0b057730aaf055b3a25f467e60f3d413b7f1290f` | 2026-11-25T04:45:54Z |
| #90 | docs: 通知過多対策の本番反映結果と残課題を総覧に追記 | merged | `e014009d9a669ef57c4c76185d27d490e10260c4` | 2026-11-25T04:39:26Z |
| #91 | feat: 30mm/h大雨通知を単一閾値に統一・通知アイコン導入 | merged | `926022d4d8fb849c6dd0e9c909499d87195831f9` | 2026-11-25T04:42:42Z |
| #92 | docs: アメふる精度最優先の開発順序を総覧へ登録 | merged | `210d708d31fe940afbccf0f82cf55ad02057daf0` | 2026-11-25T04:38:22Z |
| #93 | WIP: 通知重複防止・配信整合性の第1優先監査 | open | `a0a4cc891065a52333c7aaca8b93193d8cb7c2d9` | 2026-10-27T19:02:36Z |
| #94 | docs: 降るよ最優先の製品方針と研究所在を総覧へ | open | `9657b86fc02a76946dd2f5e2db1a3c8cdf658d77` | 2026-10-27T19:03:12Z |
| #95 | 設計: 前回通知を踏まえた雨接近メッセージ | open | `1e39976d58c78f287020956c800b356774209752` | 2026-10-27T19:08:37Z |
| #96 | 外部AIレビュー用の安全な静的ページ（プレビュー専用） | open | `f9fe24bf2f74c82096017b809c02e2d925b5db3f` | 2026-10-28T13:04:49Z |
| #97 | Preview only: 外部AIレビュー用の公開総覧 | open | `713eca9ebee4587f8653ac8a80a8ef99e07210cd` | 2026-10-28T13:14:12Z |
| #98 | 研究: 通知予測と実況の自動答え合わせ基盤 設計 | open | `79b4bae479f9b39f48d9fbf0d1745944a3442804` | 2026-10-28T16:57:35Z |
| #99 | 通知予測の本番記録とレーダー実況の自動照合を追加 | merged | `626c66338dbb81f8ea1b4ccc1bb7487b89a31cf8` | 2026-11-25T04:41:53Z |
| #100 | 通知地点の半径1km予測・実況画像を独立保存 | merged | `4b0cd60ba63b77bd7241520d2024cda7e1f15792` | 2026-11-25T04:42:36Z |
| #101 | 点・面・併用の雨判定をシャドー比較 | merged | `87320a16e3f9f04884a3cc2591ab47b43a3c230b` | 2026-11-25T04:42:19Z |
| #102 | 開発者専用の雨判定比較ラボを追加 | merged | `128791dc03bb3e3d8bd7f4698fc275a1017e7a14` | 2026-11-25T04:42:22Z |
| #103 | 実通知538・539の監査と、不一致パターン・具体的理由の表示 | merged | `c23715472dfe8733adddbdcac91d6aa9d7d0b58a` | 2026-11-25T04:36:41Z |
| #104 | 雨なし現況で継続中の接近予測を再通知しない・購読別の送信権を永続化 | merged | `03ba9cc8d5209ea281b7d5409d91d6dd79606a9d` | 2026-11-25T04:43:28Z |
| #105 | 予測通知の初期移行で直前の解消確認を正しく引き継ぐ | merged | `326f6d92485e0e158afcd62db5b37131e11dfc51` | 2026-11-25T04:43:24Z |
| #107 | chore: 読み取り専用の開発忘れ物検出（両プロジェクト共通方式） | merged | `bd03ccc3b96855cfbba2b74409668ce206964f5c` | 2026-11-25T04:36:57Z |
| #108 | 大雨通知をエピソード1回に制限し、30mm/h自動評価を追加 | merged | `9970fad666c6d863c8a9cf17044e141b85bb2596` | 2026-11-25T04:46:32Z |
| #109 | 研究用: 大雨予測の継続性判定（通知ロジック非接続） | open | `6e650705260825c33a9905bbd3802919ba341cc4` | 2026-11-03T23:54:32Z |
| #110 | docs: 2026-11-01棚卸し・調査結果を台帳へ保存 | merged | `b2ddc796abf2834b549f2c1056d204747e818535` | 2026-11-25T04:38:57Z |
| #111 | docs: 旧監査ブランチの追加調査を台帳へ記録 | merged | `5b1d48d44666ccee5e845bb5cf0689379c42bd8d` | 2026-11-25T04:39:01Z |
| #112 | docs: 未整理ブランチの保全・照合・整理候補を分類 | merged | `aee1b209c7f9dcc1e5803ec912ac72960d8fa237` | 2026-11-25T04:38:32Z |
| #113 | docs: 旧ブランチとmainの機能単位照合を記録 | merged | `566a02c5d5232ab4d47d310e8866de71c142074d` | 2026-11-25T04:38:39Z |
| #114 | docs: 旧実験コードのmain照合記録 | merged | `35727866365a69ce55aaa26313accdf019691ad8` | 2026-11-25T04:39:04Z |
| #115 | docs: 旧テスト・計測コードのmain照合を記録 | merged | `56cccb600dff30c43bc362140c28b31e5272c047` | 2026-11-25T04:39:44Z |
| #116 | docs: 開発台帳に旧テスト照合記録を追加 | merged | `8854cb0c96d77d6c1d7a26378ad7be24c22bf585` | 2026-11-25T04:39:08Z |
| #117 | docs: 現行処理経路と旧実験の追加照合 | merged | `aebac8a57a5dd0202ff4e5780d397d91c090cee3` | 2026-11-25T04:38:46Z |
| #118 | Run read-only development inventory daily at 10:17 JST | merged | `fed609ad6778c8214a7a7bdd43fb84cce4e73298` | 2026-11-25T04:36:53Z |
| #119 | Correct main overview inventory status and daily schedule | merged | `a0fa21fa71c7ef2ae19dbc201a121445470afebc` | 2026-11-25T04:38:42Z |
| #120 | Add concise development operations index linked from ledger | merged | `3eb68f2de6e08348f4896548b9ead204f4a02a74` | 2026-11-25T04:39:14Z |
| #121 | Document inventory delta review and ledger update procedure | merged | `f692324806ded5ce7945f3630be70e083df08b88` | 2026-11-25T04:38:53Z |
| #122 | Generate daily read-only inventory delta and ledger update candidates | merged | `d1e2f50c677432a42852e0c03ccd05d4f3353f31` | 2026-11-25T04:40:51Z |
| #123 | Allow read-only access to previous inventory Actions artifacts | merged | `ba96859f6486975e40e4ee9eb67e48b5210e5280` | 2026-11-25T04:43:45Z |
| #124 | Preserve daily inventory when prior artifact returns HTTP 401 | merged | `d1a53b526f16c838c6a72ee24ffa7d8b3c495459` | 2026-11-25T04:43:48Z |
| #125 | Diagnose HTTP 401 during inventory artifact comparison | merged | `112eb50002512097281e59fca830caf1b7ec651b` | 2026-11-25T04:43:52Z |
| #126 | Inventory phase 2: read-only triage and ledger review proposals | merged | `ae828fb24b911bfa22e84fc057b0cb6b17902020` | 2026-11-25T04:41:02Z |
| #127 | Fix malformed JSON and markdown in inventory triage artifacts | merged | `0cb3954f8558cab23ab0dcf2d9c29c77dcd46acc` | 2026-11-25T04:43:59Z |
| #128 | Inventory phase 3: use PR metadata for review-only case hints | merged | `44d3fc79beb82518fb70917603214aa51aa39323` | 2026-11-25T04:40:45Z |
| #129 | Inventory phase 3: bounded PR file evidence and maintenance triage | merged | `93caab4a85c511a9793d5720beb8164c92e5fe68` | 2026-11-25T04:40:54Z |
| #130 | Phase 4: establish safe ledger automation boundaries | merged | `55f2f23cb622f4f23d9239b6297bda54b8aa5948` | 2026-11-25T04:40:58Z |
| #131 | Phase 4: scheduled review-only ledger update PRs | merged | `aa4937ca3b0dbf48aa7aff13642113b11fffa386` | 2026-11-25T04:41:40Z |
| #132 | Fix ledger facts table columns before first scheduled run | merged | `072ddf684b21c2a9e4f10fc0aefd93a75f7c70b3` | 2026-11-25T04:45:03Z |
| #133 | Event-driven factual ledger proposals on PR changes and main updates | merged | `6d1d873258c7d8a964b6f6aada2aac2c5fbfe26e` | 2026-11-25T04:40:17Z |
| #134 | Add fail-closed checks before ledger automation writes | merged | `ca36d09279b46518c1b4f97868927e4b4b2dad2f` | 2026-11-25T04:47:01Z |
| #135 | Add diagnostic artifact and explicit permission error for ledger automation | merged | `55403d4a586f4da5af06eab9732551d171f1550b` | 2026-11-25T04:44:59Z |
| #136 | Fix inventory CI AttributeError when branch SHA is a string | merged | `19177b8c39ffc8d007b066e175be0d71afd6e760` | 2026-11-25T04:43:56Z |
| #137 | Add fail-closed PR promotion policy (review only) | merged | `31afe968045e5c5716b8f327e49d6c546e34a601` | 2026-11-25T04:42:04Z |
| #138 | Run review-only promotion classification on PR updates | merged | `295c8df8744e462c07a0bffc080eca989a83689f` | 2026-11-25T04:42:01Z |
| #139 | Add open PR review handoff report to existing inventory | merged | `17a65523bbffa4482aad4944901c0cfa9cd067fe` | 2026-11-25T04:42:08Z |
| #140 | Show human approval route for every open PR in inventory | merged | `35f95175deacbbbe5fe0fa28d9ab56f8bc10f004` | 2026-11-25T04:41:57Z |
| #141 | Prepare conservative Vercel build reduction (not enabled) | merged | `ddc8db8c4d74c47eb2287c43f687f08c77d1bb55` | 2026-11-25T04:37:32Z |
| #142 | Define full inventory, ledger and main index completion gates | merged | `11d491a12d25706a6b27182ecf5ca37b8539d8f3` | 2026-11-25T04:37:16Z |
| #143 | Complete reviewed ledger and main operations-index fact proposals | merged | `88d196dc952cb4b1d86c7ae40cf3ce3386043ec5` | 2026-11-25T04:37:12Z |
| #145 | fix: avoid proposal branch collisions on GitHub Actions reruns | merged | `73ca67612e27f6413a7f5a5c33a9c2620c8be144` | 2026-11-25T04:45:07Z |
| #148 | Inventory: report shared changed-file paths across work branches | merged | `6485641e549dfb180fb5b4255087a8065eb0af55` | 2026-11-25T04:37:19Z |
| #149 | Inventory: cross-reference branches, PR history and existing case IDs | merged | `8f577a38ef6d53b0e6877e5d3bcfc2f81160eaf6` | 2026-11-25T04:37:00Z |
| #150 | Inventory: compare exact code patch evidence across branches | merged | `4aa5951483030f85ebc5697e0f25d0d23acbb486` | 2026-11-25T04:37:08Z |
| #151 | Inventory: ranked, evidence-only human review queue | merged | `9c11b14192a5f4e2d214b6d51fc6bb51f844366f` | 2026-11-25T04:37:04Z |
| #152 | fix: reuse existing ledger facts PR on repeated inventory runs | merged | `5e4acfac946cc17b4f216a5c0d962c453f05a869` | 2026-11-25T04:37:29Z |
| #153 | fix: restore ledger facts workflow after invalid YAML merge | merged | `dec71eda8c9866709ac3a002481eaf14f0471a99` | 2026-11-25T04:45:10Z |
| #155 | Draft: JASPIC無送信MIME互換・Windows旧版比較と独立移植 | open | `a83e3f018e60daba771bf832fdfb05d480c58549` | 2026-11-06T22:35:50Z |
| #156 | docs(web): JASPIC OAuth向け公開説明・プライバシーページ | merged | `e15cb16a477ab7def56a6d696632dc246590018d` | 2026-11-25T04:41:27Z |
| #157 | JASPIC: iPhone email-login preview only (Gmail OAuth disabled) | merged | `29e257b0c69559f9b3fae7873ca1876366ae957b` | 2026-11-25T04:41:23Z |
| #158 | docs: link common development management overview in main project overview | merged | `66fcb2c47a00825796bc351bd17eee5a22148bdd` | 2026-11-25T04:39:11Z |
| #159 | 雨の判定ラボ：レーダー自動評価を主役にし現地報告を任意参考へ | merged | `5eaa58836e6da80b1536351bb05496cdefc905be` | 2026-11-25T04:46:04Z |
| #160 | 雨の判定ラボ：現地保留を主判定から外し、降り始め不明を補足表示 | open | `c5a46647e183eb00e335cefc3af4054733db9bd7` | 2026-11-05T04:04:38Z |
| #161 | ci: stop automatic previews and skip documentation-only builds | merged | `8ee8edff9b9c2fd5ce9d19eea2d408b51c768cab` | 2026-11-25T04:37:36Z |
| #162 | docs: 総覧を短くし、案件管理を開発台帳へ集約 | merged | `77d576da3d309f65b8f7292c16d8d5a71201adf9` | 2026-11-25T04:39:40Z |
| #164 | feat: Vercelデプロイ履歴の読み取り専用監視（自動制御前段階） | open | `2a4c0eeffcb8127d1cc9f3e01614d0729540a3e8` | 2026-11-11T13:06:54Z |
| #165 | docs: 雨の判定ラボ173コマの方式差分・未検証事項を整理 | open | `0ae9da31f65a2afe184a6efd36628a0ac1c2bda3` | 2026-11-08T23:18:57Z |
| #166 | fix(jaspic): accept trailing slash in Supabase URL | merged | `776fe24e8199cd565625c859b58cf6e1d067284b` | 2026-11-25T04:44:38Z |
| #167 | style(jaspic): improve iPhone login page layout | merged | `37efdbc992e3a63ea0c91c0b1a267e24742ee875` | 2026-11-25T04:44:17Z |
| #168 | Draft: JASPIC Gmail OAuth isolation and safe rollout audit (no activation) | merged | `17ef79e93311c4c1c557e523566a18f625f62f4a` | 2026-11-25T04:46:47Z |
| #169 | fix(jaspic): handle Google token response without scope field | merged | `6517de34477c8f658271d582b2ba9baf10f8e7ef` | 2026-11-25T04:44:13Z |
| #170 | feat(jaspic): prepare Gmail send-only consent offline | merged | `492c363dca14816bcfba2d88d601b6f29d7d8317` | 2026-11-25T04:46:43Z |
| #171 | feat(jaspic): save verified Gmail OAuth credentials in encrypted vault | merged | `e48e8a60568f0e5ee8ab1bffb120864091e431de` | 2026-11-25T04:46:50Z |
| #172 | fix(jaspic): diagnose Gmail OAuth vault failures without logging secrets | merged | `22e5d3d4a5c81c2f2ca8a04fac2c668e202885fa` | 2026-11-25T04:44:21Z |
| #173 | fix(jaspic): resolve diagnostic stage TypeScript build error | merged | `aee2ec75d98b733f1688c85a0fed60e8c192cf25` | 2026-11-25T04:44:24Z |
| #174 | feat(jaspic): gated single-recipient Gmail test send | merged | `af6fcb14906a8fa271f6a165b5b26ad08821cc66` | 2026-11-25T04:41:37Z |
| #175 | Research: rain notification accuracy baseline and replay plan | open | `4c8383f6154fc5136092ae75f49061ace74c35a6` | 2026-11-09T02:13:15Z |
| #176 | Rain Lab: clearer case summaries and color-coded match grades | merged | `8b556eeee0ce0443a47efbb1077981951a27a00b` | 2026-11-25T04:45:57Z |
| #177 | Rain Lab: compact case list labels | merged | `1f86e2fc1abd29668aa705b4bb791ad495e6068c` | 2026-11-25T04:46:01Z |
| #178 | Rain Lab: keep notification and forecast timestamps in case list | merged | `26f68c8668654f1db20469c2815bf36ce41e3587` | 2026-11-25T04:46:08Z |
| #179 | Research: distinguish rain onset from strengthening in failed alerts | open | `e61aad6fd16f22111cf618dc5a6e0a4e20d9fed2` | 2026-11-09T05:35:38Z |
| #180 | docs: preserve Sakikuru vision, LIVE JAPAN homepage and original X/GIF assets | merged | `8143ff3a2011a516d3d58be1258dbbb0f9b97785` | 2026-11-25T04:39:37Z |
| #181 | fix: exhaustive z4 heavy-rain scan and fail-closed missing tiles (PR #62 evidence) | open | `011ca047241641a2af4c4bf12412063e19d0e5bd` | 2026-11-09T08:07:40Z |
| #182 | feat(inventory): searchable historical PR/branch work index and experiment map | merged | `7a9ead205d805559f59b689f948389a2d07d4018` | 2026-11-25T04:39:51Z |
| #183 | 日本語開発履歴：コード・検証根拠の検索と過去結論の継続保存 | merged | `65aec4341f19db26084bd7dfcf5c5457d8206b2c` | 2026-11-25T04:41:05Z |
| #184 | fix(history): 棚卸し中に更新されたPRのコミットを確実に取得 | merged | `25107e4f0760cdcf250308b9cfbb1a2599c52936` | 2026-11-25T04:43:38Z |
| #185 | fix(history): main統合とPRマージを区別し、検証条件の検索を補強 | merged | `5619eb8e137d20cd4251d53d4c0d3c09e9ea3d6c` | 2026-11-25T04:43:35Z |
| #186 | docs: require Japanese work-history review before any new development | merged | `b9ae7ed07affee1b14312f9eb3dd8ff8b80825c9` | 2026-11-25T04:39:33Z |
| #187 | fix(test): 雨判定ラボのテストをVitestで検出できるよう修正 | merged | `50c7ac1fd9c6e7112c679fca33860e44daedfcd7` | 2026-11-25T04:46:11Z |
| #188 | feat(history): 着手前に「以前の実装・検証」を自動提示して再利用判断を確認 | merged | `d6b226c0bb2aeac2a41839c5b5963f40c918c3d1` | 2026-11-25T04:39:59Z |
| #189 | docs(history): 着手前自動照合の実測と再利用判断を保存 | merged | `e0b050d6dd7bd7cf05fc37c17d3b58acdf0afd18` | 2026-11-25T04:39:19Z |
| #190 | fix(jaspic): quarantine unreconciled historical IDs without dispatching them | merged | `eb3136ff0efc13a7e98205c31e56c17a7807fa00` | 2026-11-25T04:44:34Z |
| #191 | fix(jaspic): deliver nine verified post-migration alerts exactly once | merged | `5bec7803eea833327f74e3b1bfaee565cfbe1e44` | 2026-11-25T04:44:42Z |
| #192 | fix(jaspic): 自転車盗は通知対象外のまま隔離件数から除外 | merged | `9f59c19e9e23c730e2906c55720d12277194d6d6` | 2026-11-25T04:44:10Z |
| #193 | JASPIC: 認証期限と自動配信異常の管理者通知を追加 | merged | `4703a0eea48abc7e96c5ad3e252ddb52033edff7` | 2026-11-25T04:41:09Z |
| #194 | JASPIC: 0件の日も届く18時配信の完了メールを追加 | merged | `6abea5258257c323824ab0bdecdc77d20ccbe6ac` | 2026-11-25T04:41:16Z |
| #195 | 研究: 未通知ケースを含む雨のエピソード評価基盤 | open | `cd57655109506e45c14c2d719190df1a6c4df418` | 2026-11-10T02:36:07Z |
| #196 | docs: 日本語開発履歴の引継ぎを通常チャット・Actions経由に対応 | merged | `635b469513d0e16093c0c3853dcd2453ac2dc316` | 2026-11-25T04:38:36Z |
| #197 | feat(history): Issueへ照合結果を返却し、引継ぎと検証・完成を分離 | merged | `575b0dc055505b7eeecae6f06a45e44447d83141` | 2026-11-25T04:38:50Z |
| #201 | docs: 自動照合の合格確認まで案件調査を開始しない | merged | `77ddf8dfcbc3fd94e6683b6243a4bfb302345751` | 2026-11-25T04:39:30Z |
| #203 | docs: 照合待機から本題まで追加合図なしで継続する | merged | `06e2757d6b56ca1ff5cbbacd613742683058deec` | 2026-11-25T04:39:23Z |
| #206 | [Draft] 雨通知文C案：弱雨予報の本文だけを状況別に改善 | merged | `c47298d6b895a6445e99e742969f4221ab2e389e` | 2026-11-25T04:46:15Z |
| #208 | feat(history): 中断・再開と引き継ぎ追跡をアメふるにも展開する | merged | `2866aca5dd45fd09829e55749db6508232141e0c` | 2026-11-25T04:42:49Z |
| #210 | 固定版N03の全国大雨予報をさきどりトップに接続 | open | `1bd934d87180f2d6125d0edff5af7caa0917261a` | 2026-11-12T12:47:03Z |
| #211 | さきどりのトップにアメふるの全国大雨予報を表示 | merged | `2257cf75011bdef9f1f4e2cd511ec4a63031a256` | 2026-11-25T04:47:11Z |
| #215 | Draft: 全国大雨予報からBluesky投稿候補を生成（Issue #213） | open | `2e79ef53556d49decb0a868a9716f62ff1e5780d` | 2026-11-12T14:17:47Z |
| #217 | [Draft] 1mm/h全国雨域検証の独立スキャナ（Issue #216） | open | `30a28687f1d45435ead0ec6fd43b77957bc9feb8` | 2026-11-14T14:03:09Z |
| #218 | 開発棚卸しで実装判断と検証根拠を検索できるようにする | merged | `308e82f99b9f6e0d72bc48c65382e2b6cdef97b7` | 2026-11-25T04:40:48Z |
| #222 | [Draft] 全国雨予報6コマGIF生成の独立プロトタイプ (#221) | open | `5d9de2ff9fe5cd52a701bf718f7081c908a74924` | 2026-11-13T02:03:09Z |
| #224 | fix(jaspic): 広島・滋賀の発生日だけによる保留を解除 | merged | `e36e28bbbf9cce64d942ade6a454991f775eb118` | 2026-11-25T04:44:27Z |
| #226 | Draft: JASPIC本番送信前の読み取り専用候補プレビュー | merged | `ccc77ba88d6376ac236e96493fa5eeb0d9bd47e3` | 2026-11-25T04:41:20Z |
| #228 | feat(jaspic): add admin-only send preview button | merged | `d019d596eeafc7147a2d83c1ac92dd5f237009bd` | 2026-11-25T04:41:12Z |
| #230 | fix(jaspic): restore baseline fields safety guard | merged | `9bdb80fd6ace88b69914a8141ca6551a4422173a` | 2026-11-25T04:44:06Z |
| #232 | feat(jaspic): show held counts in completion email | open | `dba96dd6d265eabc3465d302cb60265d391f2843` | 2026-11-13T03:07:25Z |
| #234 | JASPIC送信前チェックに候補ID・新規/更新・発生日の内訳を追加 | merged | `f2e03e23db5ead350077f9602873e96113b9ee6c` | 2026-11-25T04:41:31Z |
| #236 | fix(jaspic): 滋賀の一括登録を20件制限で停止させない (#235) | closed | `e3ca534aee6c15b06c6e74567a218d3378ce5a0d` | 2026-11-27T09:31:23Z |
| #237 | fix(jaspic): 送信前チェックだけ候補件数を表示（実送信変更なし） | merged | `0abceb601fed9b5743cbc497453fdb6040eef118` | 2026-11-25T04:44:31Z |
| #239 | Draft: JASPIC 34件隔離DB・Gmail送信試験の安全ゲート | open | `18ddee678b6bf1579960bf4fdb17b078bce29387` | 2026-11-13T22:45:44Z |
| #240 | draft(jaspic): #238 分割送信の安全条件と時間予算を整理 | merged | `3a907420294655326e4da1191699cb8298ceb7d5` | 2026-11-25T04:46:57Z |
| #241 | fix(jaspic): 全分割の送信確定後に定時配信の完了を通知 | merged | `debfab93d75644d42d019ba8cda125663f0621f7` | 2026-11-25T04:44:02Z |
| #242 | feat(rain): z10タイル×N03画素対応表の事前計算（Issue #220） | open | `c858740d4a846b6bf5da3306c841cd96a4123c69` | 2026-11-14T22:26:20Z |
| #243 | Draft: z10 read-only scanner LRPM integration (stacked on #242) | open | `4e3ef0080f5f08e568f51a07a70726cda4117f44` | 2026-11-15T08:05:19Z |
| #245 | 全国30mm/h予報を5分監視からトップ用スナップショットに接続 | open | `aaa3f7014f3bb7708cac8924635a803d344a4cfd` | 2026-11-15T16:48:02Z |
| #248 | Draft: JASPICの20件分割配信を自動継続し、認証付き完了通知を送る (#247) | merged | `9302e8845f4aaf079662c3ee8710f508db493c43` | 2026-11-25T04:41:34Z |
| #251 | 全国30mm/h大雨予報とMYアメふる監視の5分起動をActionsへ移行 (#250) | merged | `d26c68a898983160b0071cbd841b023dcb14afd2` | 2026-11-25T04:42:16Z |
| #252 | さきどりトップに250m・1kmの全国大雨カードと雨雲再生を追加 (#209) | merged | `43b7a640eb730bf56edfce78c20f2ef1c15b683f` | 2026-11-25T04:40:34Z |
| #253 | 全国大雨予報トップとMYアメふるを別ページに分離 (#209) | closed | `a7fdb56c4788c02a8b0a583deadfd37d963530ef` | 2026-11-27T09:31:19Z |
| #254 | fix(rain): LRPM資材のSHA照合付きStorage配置ツール (#250) | open | `79a732eb1f16bec63141eff6d70a766847c45b9a` | 2026-11-17T01:27:14Z |
| #255 | fix: MYアメふる監視でProduction環境の既存Secretsを使用 (#250) | merged | `d2f1cbbfecb9f47f1574d28bf404a9796e1c7350` | 2026-11-25T04:45:18Z |
| #257 | fix: MYアメふる5分監視に手動検証トリガーを追加 (#256) | merged | `5336b771a5501c622234d45b581970a9cf2b5976` | 2026-11-25T04:45:14Z |
| #260 | test: 5分scheduleイベント欠落を切り分ける無害なheartbeat (#259) | merged | `9a61c4718fb8acfe69e4057b4c5c30efb7f97aad` | 2026-11-25T04:37:57Z |
| #261 | test: 無条件の5分cron対照実験（Issue #259） | merged | `21e49aab1af90f1defa2349cfb11412b2fada197` | 2026-11-25T04:38:00Z |
| #263 | test: 30分間隔の無条件cron対照実験 (#262) | merged | `81aa53035a5a0078d2866919f00c8e91784ab74c` | 2026-11-25T04:38:03Z |
| #266 | fix: 全国大雨予報で既存Supabase Secretsを再利用 (#265) | merged | `51272231ba40802e957f2e3b3cb400b6c183fe2f` | 2026-11-25T04:45:22Z |
| #268 | fix: 全国大雨予報のscanジョブにProduction環境を指定 (#267) | merged | `40437da178c5f31be0c0f112ca5cb20ece57f820` | 2026-11-25T04:45:25Z |
| #270 | 箱根日帰りガイドブックの公開 | closed | `f85e1fd682696c218d221295c4ff2bf390768a76` | 2026-11-27T09:31:20Z |
| #271 | 箱根日帰りガイドを公開 | closed | `4fd8dd875ea4f875b4490a00478a18ce0cdc74f2` | 2026-11-27T09:35:44Z |
| #272 | 箱根日帰りガイドブックを独立ページとして公開 (#269) | merged | `60a7fba24813c27c9fc8b15d95db670583ed2503` | 2026-11-25T04:40:41Z |
| #273 | fix: 箱根ガイドの短い公開URLを静的HTMLに接続 (#269) | merged | `051b70b37df369ffc31d8e392adff33a628e5e94` | 2026-11-25T04:43:31Z |
| #275 | 雨監視2本のCloudflare Cron切替に対応 (#274) | merged | `6e6141f471f22dfb26e4f676418d076bffd41651` | 2026-11-25T04:40:02Z |
| #276 | Cloudflare起動へ一本化：雨監視2ワークフローのGitHub scheduleを削除 | open | `b4a4cab2e998c8cb0493902aa02359d90143b070` | 2026-11-20T07:25:39Z |
| #278 | 全国30mm/h予報の気象庁タイル404を期限内に再取得 (#277) | merged | `cf6c893c323dc7d55c43e14f90a47a477f377ad0` | 2026-11-25T04:44:48Z |
| #280 | 全国大雨予報の6時刻分の広域タイルを先行取得する (#279) | merged | `e16c9b793395362ea989f18a7640b29d795cbb93` | 2026-11-25T04:45:29Z |
| #282 | Draft: 全国予報トップへ分離し現行トップを退避保存 (#281) | merged | `ab58639e098d75ec16ebc1553703b7c74508925f` | 2026-11-25T04:40:38Z |
| #284 | 全国大雨予報を対象時刻まで表示する (#283) | merged | `c3e2ce7bf597d1b01d3bbdc610e9a8da249ac115` | 2026-11-25T04:46:29Z |
| #286 | 全国大雨予報を広域タイル単位で更新する (#285) | merged | `6cea9870b9c9b390134586627a0928cb0c1b60e2` | 2026-11-25T04:41:50Z |
| #290 | さきどり フロント担当の作業窓口 | open | `f8379abbd20450c31f12b8c7d62af575fd00d7f9` | 2026-11-28T04:40:17Z |
| #291 | さきどり データ・通知担当の作業窓口 | open | `2f3e9fa34d765681009704dc6c802016b8668f44` | 2026-11-28T14:06:27Z |
| #297 | LIVE JAPAN 地図トップの第1段階 (#295) | merged | `cf9aea763b413bfc34e92908019887d4b053a012` | 2026-11-25T04:41:44Z |
| #298 | 実装判断を着手前の自動照合に接続し履歴抽出を拡充 | merged | `805795efc4c57e0d5c3b7386907bad9c0e538dd1` | 2026-11-25T04:40:10Z |
| #300 | 自治体の雨雲再生を連続5時刻に揃える (#296) | merged | `802c78555d47dd11fae8c917401732155fc79488` | 2026-11-27T09:06:46Z |
| #303 | 全国地図の全時刻集約・危険度優先・操作改善 (#301) | merged | `f99ae4681bce684eaf72769b621ff18d3c0d3449` | 2026-11-27T09:06:41Z |
| #305 | 着手前照合の最新原本再取得と再実行の改善 | merged | `232e48b8eb9e4367de0facef2350d321c64d328e` | 2026-11-25T04:45:40Z |
| #306 | Bluesky候補生成をタイル版に適合するドライラン (#302) | merged | `ebecf27a5d3fcbbe842d16bb6439b51e3f136afd` | 2026-11-27T18:29:35Z |
| #309 | fix(jaspic): 差分保存で変更のない全件更新を省く (#308) | merged | `08d2e7dc06cf2c4cf115675f6267f554882f5520` | 2026-11-27T09:35:37Z |
| #310 | fix(jaspic): 原子的保存RPCだけ30秒の実行予算を設定 (#308) | merged | `45caca466b702bc5c1a8a907bf905a15edc289d2` | 2026-11-27T09:35:40Z |
| #312 | 全国大雨の自治体別事案を保存する (#307) | merged | `3572f9c5b2d042e2f2716fb6d0e58c75c14c03ea` | 2026-11-27T14:53:16Z |
| #313 | 全国地図に時刻スライダーと段階ズームを追加 (#311) | merged | `a46a2b548c1c6ad4297d56eedcf91d7405ca867e` | 2026-11-27T18:21:31Z |
| #314 | 自治体別の大雨予報事案ページを追加 (#307) | merged | `e7d959b5e68129f7baf4cf3eb33b88bc20965207` | 2026-11-27T18:07:28Z |
| #316 | ふたご座流星群のイベントページを追加 (#315) | merged | `3ec9087ea305d826c5d1c86ab708d1ec9484ad81` | 2026-11-27T14:51:53Z |
| #318 | 全国地図・一覧から大雨事案ページへ接続 (#311) | merged | `4715d7b323d08e7dfb8539ab8f1c9ff60b80fd24` | 2026-11-27T18:37:07Z |
| #319 | 終了した大雨事案を気象庁レーダー実況で自動照合 (#307) | merged | `db4986619f3b54a774053c497a034ff2d13c5dbb` | 2026-11-27T19:05:31Z |
| #321 | 大雨事案に紐づくBluesky投稿計画とMP4添付を準備 (#317) | merged | `13f66483a22fb42f912c3acc4bbc4db3016b56b7` | 2026-11-27T19:06:34Z |
| #323 | 事案ページで先頭コマが未取得でもレーダーを再生できるようにする (#322) | merged | `a8752fed8e89904111f3344c3e17d2612c7fd000` | 2026-11-28T04:18:43Z |
| #325 | 大雨事案の未取得判定を自治体のタイル取得状況に合わせる (#324) | merged | `e392dfe747315ac0f6bda7a1bb92c3763808c587` | 2026-11-28T04:19:09Z |
| #328 | 構想・思想の継承：旧総覧の移行照合台帳（第1段階） | merged | `591ced3231a4b6ba34cb442d5563597b3771e6da` | 2026-12-08T04:30:13Z |
| #330 | 構想研究：いいことのさきどり — 空・季節・暮らし | open | `bf4684e12cd12456394d92366781241d9e25a923` | 2026-11-28T12:19:49Z |
| #331 | 構想研究：いいことのさきどり — 空・季節・暮らしとLIVE JAPAN（Issue #329） | open | `e2effda6c3970fe28a756384c79a9719d4e0226d` | 2026-11-28T14:17:55Z |
| #333 | 全国大雨スキャンで予算切れのタイルを次回へ先送りする (#332) | merged | `ab1fe5e65f0f2a291f915431edf2db1890eb7081` | 2026-11-30T19:41:30Z |
| #335 | さきどりトップの「雨の街」背景を見やすくする | merged | `55b43d5d9ec3bd44feb94dccf9401598c2220395` | 2026-11-28T15:58:12Z |
| #337 | 全国地図の時刻操作をスライダーに集約する | merged | `c5cc877df2f414acb1c5d815a255b4984887436d` | 2026-11-28T16:27:12Z |
| #339 | fix: JASPIC分割継続の認証を移設後本番へ揃える | merged | `1803b7b08f2e94b0543756da01cefa99af494799` | 2026-11-28T16:26:42Z |
| #340 | docs: JASPIC復旧・21件完了通知の受信結果を台帳へ保存 | merged | `a4b03813b64a45558270d23d051057d5ba98eb3f` | 2026-11-28T16:29:11Z |
| #342 | 全国地図の再生終了後に全時刻へ戻す | merged | `7e0e05979fff8416b9ec8f08da97fc8635aa28a6` | 2026-11-28T18:08:23Z |
| #344 | 事案ページの詳細帯レーダーを上部へ移動し初回自動再生 | merged | `99fa5e0e1e514db01d362c4403f4cebe88e802bb` | 2026-11-28T18:23:38Z |
| #349 | 詳細帯レーダーを1周で停止 (#345) | merged | `2586f0eb0397b20203b3201d7dbf48f3c95536ee` | 2026-11-28T19:23:26Z |
| #351 | 詳細帯レーダーの完走後に先頭へ戻す (#350) | merged | `baab085a41ca407671d6f95adacda996c900fb43` | 2026-11-28T19:28:45Z |
| #355 | feat: LIVE JAPAN 光の地図 Phase 1 (#354) | merged | `870ca7d7a225726d42432a27fe44ce2961996627` | 2026-11-28T23:52:13Z |
| #357 | 光の地図：初期表示を一段寄せる (#356) | merged | `d4398ab9432b2cdbd7fba9447888e9cf31a1b876` | 2026-11-29T00:11:42Z |
| #359 | 光の地図：30mm の点も光らせる (#358) | merged | `5573b83152038c829fcc8536a4d984df511814d4` | 2026-11-29T01:18:18Z |
| #362 | 光の地図：初期表示の画角ルール（長野中心／最強の雨の密集地・zoom 6.5） (#361) | merged | `79799e25e2fb6d44a50ce699b9e757acfef4abbf` | 2026-11-29T12:21:58Z |
| #364 | トップ地図の初期ズームを雨クラスタの広がりに連動させる（#363） | merged | `f8dff2168b2a8024f4371b4956b9d57d82c24e6c` | 2026-11-30T01:42:40Z |
| #366 | LIVE JAPAN の顔に地球儀ビューを乗せる（昼夜・夜の光・雨ドット）(#365) | merged | `b9b430e3aa10def696b84fbbbb0b21c47c2b485a` | 2026-11-30T02:18:53Z |
| #368 | 地球儀の雨ドットを平面と同じ時刻フレームに揃え、初期表示をもう一段寄せる (#367) | merged | `bd183c19946285ae7ab694a3840ab729e7e11443` | 2026-11-30T03:15:15Z |
| #370 | 地球儀の雨ドットを平面のように強く光らせる (#369) | merged | `372fd0ba73f8081f6888bd4792ea3a65c1aee4ff` | 2026-11-30T03:22:38Z |
| #372 | 事案ページの「答え合わせ」を「リプレイ」に置き換える (#371) | merged | `b7017cfbec5a7788811bf4f946f7c589190d867a` | 2026-11-30T03:35:54Z |
| #374 | 地球儀が雨を描けない版があるのを修正 (#373) | merged | `1cc6eef703fbcd643cc9a87112ae2eea0e7b8282` | 2026-11-30T04:51:59Z |
| #376 | 地球儀の初期フレーミングの最小スパンを2度へ (#375) | merged | `d1afcebbee4ca0a116613a4e5ecbf9f67b2280e8` | 2026-11-30T05:16:59Z |
| #377 | 雨雲レイヤーを不透明度0.7で合成する (#326 データ側) | merged | `d1cd6c23dc86c3d14667e265a46d5a8574b03378` | 2026-11-30T09:48:05Z |
| #378 | 事案ページのレーダー再生でも雨雲レイヤーを半透過にする (#326 フロント側) | merged | `c6d3398f24bb2b6417577bf1f1fb5f9eea461824` | 2026-11-30T09:55:29Z |
| #380 | 衛星の軌道レイヤー（ISS／スターリンクトレイン）を光の地図に載せる（#379） | merged | `1bf9b81fe3f67e1e1f3ce5082e8eefa8d1323c60` | 2026-11-30T12:03:05Z |
| #381 | 衛星TLEルートを片系劣化に直す（#379 フォローアップ） | merged | `942fdb66a38fb8f81068a7eb5ee2dc0147a39c46` | 2026-11-30T12:07:59Z |
| #383 | 地球儀の夜のベールに下限を入れる（#382） | merged | `a4714f5d7ee1c917e01fcb8f1d2fa950e6b73a54` | 2026-11-30T13:35:01Z |
| #385 | 地球儀の街の光を加算グロー＋ハローにする（#384） | merged | `150d23385a669e14344b0820d0157d6fa686c8c4` | 2026-11-30T13:59:32Z |
| #388 | 地球儀の街の光をもう一歩：光ポイント6,800点＋半径のスパン連動（#387） | merged | `8287e0ba0ba5c2f30ba79e70d4b8f23dd03aa683` | 2026-11-30T14:37:38Z |
| #390 | 地球儀の土台をWebGL化：夜の光を平面と同じVIIRS画像で（#389） | merged | `15818e899d824a6a666f9a445e5781602ec01026` | 2026-11-30T14:58:51Z |
| #392 | 地球儀にレイヤートグル（雨・衛星・光・昼夜）（#391） | merged | `9754f2b98cca69fb20d21b5549eee130eb157134` | 2026-11-30T15:27:07Z |
| #394 | 地球儀のクロームをプロトタイプ準拠にする（#393） | merged | `cd40dfacb601204bc3997fcf6b275ef523289754` | 2026-11-30T15:55:56Z |
| #396 | 地球儀に「空」レイヤーを追加する（#395） | merged | `0157012f1e9651743a569b71d23821ce00753a44` | 2026-11-30T16:10:17Z |
| #398 | 地球儀クロームの寸法をプロトタイプと完全一致させる（#397） | merged | `b4a41dc48e4502adcdc7f59431083487da279f56` | 2026-11-30T16:35:38Z |
| #400 | 地球儀に月の軌跡と太陽（マーカー＋軌跡）を出す（#399） | merged | `71216473d3b446a8ba606813975366b8f9158bde` | 2026-11-30T16:44:45Z |
| #401 | 延長帯のみの大雨でも事案を生成し「事案を見る」を表示する（#386） | merged | `587ec26da58de7b94c24792918e0abc5c26a4478` | 2026-11-30T19:17:52Z |
| #402 | 版の先頭コマを処理遅れで捨てない (#353) | merged | `c9c7fb8d79c349fdfc0c995088537ce1d1ab2cea` | 2026-11-30T20:56:51Z |
| #404 | 事案ボタン：登録待ちの間は「事案ページ準備中」の無効表示を出す (#403) | merged | `dc23e33071656eda29f380f36d1dd9d8be4dda17` | 2026-11-30T22:53:12Z |
| #406 | 空レイヤーのトップ /sky（空の予定カレンダー）を新設 (#405) | merged | `4ed5a6ade6398c877e7c40e549d3dbcb133f9372` | 2026-12-01T03:59:30Z |
| #409 | Bluesky の 50mm 投稿を全件個別にする（安全弁つき） (#408) | merged | `eca15858700b9354a5c733b1fb5756d429e14488` | 2026-12-01T04:14:03Z |
| #410 | エマージェンシーモード Phase 1（気象庁XML取り込み＋現在状態＋顔の切替） (#407) | merged | `6949f6ebd73bf4267ddec8ec46eb0afefad7f749` | 2026-12-01T04:33:26Z |
| #411 | jma-xml-ingest の起動方法を修正（トップレベル await → main().catch） (#407) | merged | `48f9690f4edbb354066928bfc84f1bcf1a46d774` | 2026-12-01T04:59:02Z |
| #412 | jma-xml-ingest の重複排除を量に耐える形へ（ページング＋官署ごとの最新のみ＋透かしガード） (#407) | merged | `51c21402e06ba19830e0529ad9806a62f6c89256` | 2026-12-01T05:06:19Z |
| #413 | jma-xml-ingest：透かし以下の官署グループはダウンロード前に除外する (#407) | merged | `a170b5e8baf3fa48b5e0b0896194dd3e8cac145d` | 2026-12-01T05:14:45Z |
| #415 | 通過中ポップアップのタップで軌跡へ飛ぶ (#414) | merged | `4f4b1515be0ca427c31ad26f65fe79bc7fd61513` | 2026-12-01T05:28:16Z |
| #417 | 空にかざしてISSの通り道を見るページ /satellites/skyview (#416) | merged | `1e022c05b5c553c22b3c4f8ddcf9fbeccfefe737` | 2026-12-01T05:52:41Z |
| #419 | 空ビューアーの方角追従を修正（傾き符号・コンパス明示・画面外ガイド） (#418) | merged | `7be765718fc5eef29b1c9e292bc301fdaef7e71a` | 2026-12-01T08:46:51Z |
| #421 | CI復旧：通常チャットからの代替起動 (#420) | open | `ac5d5369bfc184abc447e987198c571795ecc148` | 2026-12-03T14:10:18Z |
| #422 | JMA XML取り込みの起動元をCloudflare Cronへ切り替える受け口（#407） | merged | `7eec7d396bf289e6397004984c27585f9a2b3df9` | 2026-12-02T01:51:13Z |
| #425 | 箱根ガイド公開終了 (#424) | merged | `02d46c1d7d82680aa2b984c56be9f662800770d4` | 2026-12-02T08:02:27Z |
| #427 | Draft: 全国大雨実況先行保存の隔離実装 (#426) | open | `a06d20e876b73f529e3f578e8830b688f71662b9` | 2026-12-03T11:23:15Z |
| #430 | 着手前照合と構想・思想継承を統合 | merged | `63405e9456e8404417c251977f1968feb9690a2c` | 2026-12-08T01:44:21Z |
| #433 | エマージェンシーモード Phase 2：指定緊急避難場所＋給水ポイント（GPS連動・近い順） (#432) | merged | `188299bce7339131a30910970a49a027ccd38999` | 2026-12-06T14:31:48Z |
| #434 | エマージェンシー取り込み拡張：警報全種別・土砂災害警戒情報・指定河川洪水予報（#431） | merged | `f896e5571351c1c544a11f225195427a66f4fc29` | 2026-12-07T02:20:25Z |
| #435 | 緊急帯がヘッダーに隠れる不具合の修正（#431 フォローアップ） | merged | `b20240a7aa4a8a208dd927d22fb414fe3e6e9e6e` | 2026-12-07T02:29:50Z |
| #436 | 地球儀の雨の発光を平面マップの発色に寄せる | merged | `e375c3132198fc8f7997e88b8f73293133461e5e` | 2026-12-07T02:35:57Z |
| #437 | 共通ヘッダー化（LIVE JAPANトップにも）と緊急帯の見出し潰れ修正 | merged | `95837b30fd4dffb888227b3a840304313650a256` | 2026-12-07T03:33:18Z |
| #438 | MYアメふるに共通ヘッダーを追加 | merged | `620bc20f0f510a4b2950948c3b7f79f528a6ad10` | 2026-12-07T03:38:53Z |
| #439 | MY色統一・仕切り線削除・PWAナビ戻り修正・地球儀の帯重なり解消 | merged | `9bf362939980ccbd0f32f8b8c15a04f37f781893` | 2026-12-07T04:02:12Z |
| #440 | 大きなページ見出し2つを削除（全国地図・MYアメふる） | merged | `7e6ccfd9121913b9056865805a14782d0e2c9b5a` | 2026-12-07T04:18:56Z |
| #441 | 全国地図の見出し跡の隙間を詰める | merged | `b9bbb27f9d63576b25d88ed08b19722ffd89ec36` | 2026-12-07T04:34:21Z |
| #443 | 給水拠点のオンデマンド収録（#442） | merged | `a58fe0630d016b1bf184711a3b1448825e907c60` | 2026-12-07T05:25:03Z |
| #444 | 給水APIのパラメータ名不一致を修正（lng）(#442) | merged | `35184e05ccca179544d3bd43c1f87d1a424c4b69` | 2026-12-07T05:37:38Z |
| #445 | 収集ワークフローをProduction環境で実行（#442） | merged | `a044d009c363cb840bae1d311969e0a88a66f1b1` | 2026-12-07T05:43:52Z |
| #446 | MY背景の包み漏れ是正と緊急ページの位置情報説明を実態に合わせる | merged | `521f7a4ddea89a01f9cb88117edc80fed5726bd4` | 2026-12-07T05:59:54Z |
| #450 | 雨通知タイトル「🚨 大雨警戒」→「☔️ 大雨警戒」（#449 項目1） | merged | `9cd9314422e0ce7ff4b66494ad13d02e19cf09a3` | 2026-12-07T06:42:04Z |
| #451 | 線状降水帯直前予測の取り込み（#447 第1段） | merged | `7bbbff4dbd010150d73a6364e0a938fcdaca8811` | 2026-12-07T07:08:44Z |
| #453 | MYアメふる本体の棚卸しと本番受入記録 (#452) | merged | `d38d282c797476fa28c9a5441fcc5c2b3d4ecb7a` | 2026-12-07T07:21:58Z |
| #454 | 雨終了通知を接近通知済みエピソードに限定 (#449) | merged | `6cda54d6c2a0aa00e3b539ceff8dd0e1fe1a55f6` | 2026-12-07T13:04:13Z |
| #455 | エマージェンシーモードの通知（#448） | merged | `fbecc699f8a9cc1613e6e6aa14f177866627fa07` | 2026-12-07T07:57:58Z |
| #456 | Edge FunctionsのGitHub経由の配備経路（#448） | merged | `b5475c3fca5c6022612965a71511a0b640b83e4a` | 2026-12-07T08:06:00Z |
| #457 | 配備ワークフローの確認フラグ修正 | merged | `98346f67b51857f80e2a80a843e24daf982d8ee9` | 2026-12-07T08:30:19Z |
| #458 | 配備ワークフローの確認フラグ修正（実際の変更） | merged | `c461a6924e9327da0b9ba2b1df40bc63d6413036` | 2026-12-07T08:34:51Z |
| #459 | Bluesky事案動画を10fps化（2枚目落ち対策） | merged | `d5ed562ee22fc0edc940290d8a9bdb01b33be5bd` | 2026-12-07T09:28:37Z |
| #460 | 緊急表示を新防災気象情報の名称・レベルに統一（公式名表示＋レベル接頭辞で段階判定） | merged | `88a9b180a9e8af2425a86d9c4454d1b3ecb2d4a6` | 2026-12-08T00:52:26Z |
| #462 | VISION-021 空のさきどりの基本思想を登録（第73回） | merged | `e37efe1759a4ef126db892bbf8ad8c656bf81589` | 2026-12-08T08:42:59Z |
| #463 | VISION-021「絶景のさきどり」提案とスポット登録構想を登録（第74回・第75回） | closed | `670f1b9e81d3e26a2e375b5ce2394b9d2b9155c6` | 2026-12-08T08:40:44Z |
| #464 | 絶景のさきどり候補台帳（基礎調査）を docs/research/scenic-sakidori に登録 | merged | `a77fedc8432e00fea8a62b6df06402fa46ee748d` | 2026-12-08T08:43:02Z |
| #465 | VISION-021「絶景のさきどり」提案とスポット登録構想を登録（第74回・第75回） | merged | `a97999306fd1c1ca2b465cad0d4bdc93e71d14eb` | 2026-12-08T08:43:00Z |
| #466 | VISION-021 絶景のさきどり研究の方向を登録（第76回、ユーザー決定） | open | `52c6a2c1f06cb7128c39fc9b524d6da1640f2955` | 2026-12-08T14:56:32Z |
| #468 | 絶景のさきどり：本栖湖（元旦ダイヤモンド富士）ページを /sky に追加 (#467) | merged | `317c2b682fad32f5fd411cb9b2b9bdf90e8ab6c6` | 2026-12-08T16:53:50Z |
| #470 | MYアメふる見張り地点登録：名前が空欄なら住所の先頭をデフォルト名にする (#469) | merged | `c08d0b0199b426e22b5778c756a7c733cc8e6e0a` | 2026-12-09T00:21:04Z |
| #472 | 大雪のさきどり：構想台帳 第78回登録と調査レポート（#471） | merged | `0ce70c96275bf33fa509a8507fbc4df64d6009c2` | 2026-12-09T00:39:19Z |
| #475 | キキクル全種取り込みの決定：構想台帳 第79回登録（#473） | merged | `1097c2e3e8bc9245b84dd7d3fb9977db4fbbccdf` | 2026-12-09T00:49:26Z |
| #476 | 大雪のさきどり第1段：気象防災速報（短時間大雪）の取り込みと表示 | merged | `c6b6b367bbc34fdee876b41d93c2382eef66653b` | 2026-12-09T01:34:34Z |
| #480 | キキクル実装 設計＋実装準備パッケージ（Issue #477） | merged | `7d95cb909b1684cf708d4c3f810e2d74d0b55514` | 2026-12-09T03:40:53Z |
| #481 | 状況解説（気象解説情報）の取り込み設計（Issue #478） | merged | `7a5a55f60294cdb09208cd7dfdc50934ee28aac6` | 2026-12-09T03:40:59Z |
| #482 | 既存の棚卸しと履歴検索に構想・研究・中断案件を統合 | merged | `345aa93efead4aec876478a6bec574af2ff08008` | 2026-12-10T01:38:40Z |
| #486 | 緊急モードの避難場所注記に「開設状況はさきどりでは分からない」を明記 (Issue #483) | merged | `11bdd364afc41af4eb670ce836250cb7da35dd32` | 2026-12-09T04:18:40Z |
| #487 | ハザードマップ専用画面の新設（Issue #485） | merged | `849065bf8a874b088138699b49215a2f11ac7ffb` | 2026-12-09T04:38:19Z |
| #489 | ハザードマップ画面のレイアウト改善（地図の全画面化と注記の地図下固定） | merged | `9f93baefa2db74260c5ac7a8d8d4d6ce8ac3dda2` | 2026-12-09T05:26:54Z |
| #491 | ハザードマップ拡張：土砂レイヤーの追加と警報からの市区町村ハザードマップリンク（Issue #490） | merged | `8b745671990faae20f5a46cfaa60448e3f50221b` | 2026-12-09T06:27:41Z |
| #494 | ハザードマップの入り口（検索ページ）の追加（Issue #492） | merged | `8eabf7d5b368eeab761508407f3e8485db563ab6` | 2026-12-09T08:18:04Z |
| #495 | ハザードマップへの導線追加（MY登録地点・大雨事例ページ・全国地図）（Issue #493） | merged | `40d76e667f176eece7ff40159c9a305960f45d46` | 2026-12-09T08:18:09Z |
| #497 | ハザードマップ地図ビューのレイアウト変更（見出しブロック削除と注記の入り口ページへの移設） | merged | `f34b6714b0f2927086d24ff5aa5a29a9455496dc` | 2026-12-09T08:57:42Z |
| #499 | ハザードマップ地図ビューに入り口へ戻るボタンを追加（地図上コントロール化） | merged | `5f0196aa314f3aa625d8458c3238d0c73db3e882` | 2026-12-09T10:20:21Z |
| #501 | Bluesky大雨予報の時間まとめ投稿に都道府県名を付ける（#500） | merged | `720df87e396b50be488b3d3bb76a336d0cec751a` | 2026-12-11T00:17:42Z |
| #502 | 空イベントの案内終了時刻をカレンダーの日と分ける（ふたご座・本栖湖） | merged | `db684803c8247ae798cab29a69cfc9be5f4ac2e7` | 2026-12-14T08:07:09Z |
| #503 | 気象解説情報を/emergencyに原文表示する（#478 第1段） | merged | `08f18ba534c885caf150f37abfe0c78265640db0` | 2026-12-17T21:04:41Z |
| #505 | LIVE JAPAN平面モードの警報表示を仕様（地球儀）に合わせる | merged | `515420f0685039c879b21737a795ac755c95b018` | 2026-12-17T23:35:19Z |
| #507 | fix: 全国大雨事案取り込みから期限切れ掃除を分離 (#506) | merged | `8c0b18df3165131cd5c088f0bd90b39e5d48a486` | 2026-12-25T17:14:23Z |
<!-- INVENTORY_FACTS_END -->
