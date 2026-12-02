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
