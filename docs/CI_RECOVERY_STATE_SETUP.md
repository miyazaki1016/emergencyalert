# CI復旧状態ストアの準備・有効化条件 (#420)

未有効化。通常CIの権限と必須チェック名を維持する。

- 専用ブランチ ci-recovery-state を別途承認後に作成する。対象PRごとの reservations/<PR>.json を、完全な既存履歴を照合してから初期化する。欠損を空の履歴と解釈しない。
- Contents APIの更新には Contents: write が必要。リポジトリ単位の権限であり、ブランチ限定ではない。信頼されたコードだけを実行する書込主体を選び、main等への書込を防ぐ保護設定を検証する。PR由来コードに書込トークンを渡さない。
- 既存の issues / workflow_dispatch / rerun のすべてで受付を強制し、再実行による受付バイパスを防ぐ。通常CIとの全体排他は未解決。
- 同一PRの旧HEAD pendingを含む排他、同一HEAD最大3回、CAS競合・403・404・通信結果不明時の停止を実APIで確認する。
- 予約完了は認証済み実行証拠に基づくCAS更新のみ。タイムアウトだけで解除しない。履歴と予約の二重計上は安全側だが可用性課題として残す。
- 現在の読み取り専用CIに書込ステップを有効化しない。専用ブランチ・権限・保護設定・実API試験は別途承認対象。
- 参考: https://docs.github.com/en/rest/repos/contents#create-or-update-file-contents

## 固定タグ・書込主体の有効化前審査

- 候補コミット: 0e600628c0e852b611ea2b574e13bb04426c100f（4ワークフロー成功）。候補であってタグ作成承認ではない。
- タグ作成・保護変更・権限変更は所有者の別途承認必須。タグの更新・削除・再作成を禁止し、バイパス主体を精査する。タグ作成主体と実行主体を分離する。
- 書込主体は専用状態ストアのみへの書込を強制できることが必要。Contents write はリポジトリ単位なので、アプリ本体の全refを保護できない場合は別リポジトリの状態ストア等を別途審査する。PRコード・checkout・npm実行に書込資格情報を渡さない。
- 固定タグは起動前二重照合だけでは競合窓を消せない。保護が確認できない場合は起動禁止。実行原本のコミット照合は事後検出であり予防の代替ではない。
- 現時点の読み取り結果（取得不能は未確認扱い）:
  - /rulesets?includes_parents=true: retrieved []
  - /rules/branches/main: unverified INVALID_ARGUMENT: Error code: INVALID_ARGUMENT; Error: HTTPError: 400: GitHub Fetch URL is not an allowed public GitHub repository or search endpoint. (Response: None)
  - /rules/branches/ci-recovery-state: unverified INVALID_ARGUMENT: Error code: INVALID_ARGUMENT; Error: HTTPError: 400: GitHub Fetch URL is not an allowed public GitHub repository or search endpoint. (Response: None)
  - /branches/main/protection: unverified FORBIDDEN: Error code: FORBIDDEN; Error: GitHub API error 403: {"message":"Resource not accessible by integration","documentation_url":"https://docs.github.com/rest/branches/branch-protection#get-branch-protection","status":"403"}
  - /git/matching-refs/tags/ci-recovery-: retrieved []
  - /actions/permissions/workflow: unverified INVALID_ARGUMENT: Error code: INVALID_ARGUMENT; Error: HTTPError: 400: GitHub Fetch URL is not an allowed public GitHub repository or search endpoint. (Response: None)
- 接続権限: {"admin":true,"maintain":true,"pull":true,"push":true,"triage":true}。これは将来の復旧実行主体の権限証明ではない。
- 実タグ・権限・設定変更なし。保護の完全性と実行主体の隔離が確認されるまで有効化しない。

## 状態ストア隔離方式の比較（未採用・設計審査）

検証基準HEAD: 124bac63b6e763ec001d430001755717809341be、全4 CI成功。

| 項目 | 現行: 同一repo専用branch | 別repo隔離 |
|---|---|---|
| Contents write の影響 | アプリrepo全体 | 状態repoのみ（別資格情報・単一repo限定の場合） |
| CAS | 実API競合試験済み | 同じContents API方式を再利用可能、実API未検証 |
| 起動権限 | Actions write が別途必要 | 同じ。アプリrepoにContents writeを与えない |
| 保護 | 全アプリrefと固定タグの保護が必要 | 状態repoの保護とアプリ固定タグ保護が必要 |
| 運用 | 既存branch再利用 | 新repo、資格情報、移行、監査が必要 |

現行実装は createGitHubRecoveryBackend の repository が対象PRのrepoと状態保存先を兼ね、launch/reconcile が target.repository を渡す。隔離案では targetRepository と stateRepository を信頼済み設定で分離し、状態キーに対象repoとPRを含める。別repoの固定許可リスト、同一repoへの誤接続拒否、状態専用transportとActions専用transportの分離が必要。履歴照合は対象repoのread-only経路を維持する。新repo作成・資格情報発行・権限変更・状態移行は未承認なので実行しない。

推奨候補は単一repo限定の状態書込資格情報とアプリrepo限定のActions起動資格情報を分離する方式。Actions write は特定workflow限定ではないため、それだけで安全性が証明されるわけではない。信頼済み実行主体、固定タグ保護、既存workflowの権限・副作用監査、任意ref起動の防止を別途確認する。状態repoの公開可否も別途決定する。現行方式の有効化は禁止のまま。隔離方式の採用決定も未実施。

## 採用方針
所有者は別repo隔離方式を採用。ci-recovery-isolated.mjs に既存CASと予約判定を再利用する未有効化アダプターを追加。対象repoと状態repoの分離、対象repo別名前空間、同一repo拒否、状態・起動通信分離を模擬APIで検証する。実資格情報の権限分離は未検証。新repo・タグ・権限変更は別途承認。旧経路は未有効化のまま。
