# CI復旧状態ストアの準備・有効化条件 (#420)

未有効化。通常CIの権限と必須チェック名を維持する。

- 専用ブランチ ci-recovery-state を別途承認後に作成する。対象PRごとの reservations/<PR>.json を、完全な既存履歴を照合してから初期化する。欠損を空の履歴と解釈しない。
- Contents APIの更新には Contents: write が必要。リポジトリ単位の権限であり、ブランチ限定ではない。信頼されたコードだけを実行する書込主体を選び、main等への書込を防ぐ保護設定を検証する。PR由来コードに書込トークンを渡さない。
- 既存の issues / workflow_dispatch / rerun のすべてで受付を強制し、再実行による受付バイパスを防ぐ。通常CIとの全体排他は未解決。
- 同一PRの旧HEAD pendingを含む排他、同一HEAD最大3回、CAS競合・403・404・通信結果不明時の停止を実APIで確認する。
- 予約完了は認証済み実行証拠に基づくCAS更新のみ。タイムアウトだけで解除しない。履歴と予約の二重計上は安全側だが可用性課題として残す。
- 現在の読み取り専用CIに書込ステップを有効化しない。専用ブランチ・権限・保護設定・実API試験は別途承認対象。
- 参考: https://docs.github.com/en/rest/repos/contents#create-or-update-file-contents
