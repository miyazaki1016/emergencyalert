# 第12回 中断・復帰記録

再開基準は第11回保存コミット1f88d32086722e9f5b8ec4b717393c14ad93a5ad（研究ブランチ取得時HEADと一致、親側でも確認済み）。第11回18ファイル・台帳127行・計算コード・検証結果を再取得して再利用した。mainのAGENTS.md、PRODUCT_VISION_INDEX（VISION-021第73–75回）、SAKIKURU_PRODUCT_CHARTER、Muse側候補台帳（PR #464）を確認。第12回はWork側の制限に伴いMuse側が引き継いで実行した。照合は [preflight.json](preflight.json) に記録。

| 指標 | 第11回 | 第12回 |
|---|---:|---:|
| 台帳行 | 127 | 128 |
| 既知の重複1組を除く候補 | 126 | 127 |
| 条件付き計算可能 | 7 | 7 |
| 条件不足 | 108 | 109 |
| 計算対象外 | 12 | 12 |
| A・場所と季節の案内可能 | 2 | 2 |
| A・公式の特定日時の案内可能 | 1 | 1 |
| B・独自計算の特定日時の公開案内可能 | 0 | 0 |

案内区分は台帳の計算可否から独立。第12回の新規は湘南平SKY-0128（国交省公式の日付目安、条件不足）1件のみ。案内可能件数は増やしていない。本栖湖の曜日不一致は主催者の別公式情報で解消し、採用範囲は通常枠2026年12月28–30日のまま。中茶屋はDEMモデル視点で試算し公式目安と整合したが、視点が未確認のモデル点のため計算分類は条件不足のまま。

[台帳](national_registry.csv) · [47都道府県](prefecture_progress.csv) · [公式情報の追加調査](official_addendum.md) · [本栖湖重点検証](motosuko_focus.md) · [桜島計算研究](sakurajima_study.md) · [稜線共通仕様案](ridge_spec.md) · [鮮度管理仕様案](freshness_spec.md) · [機会抽出試験](opportunity_trial.md)

次は中茶屋の具体視点（現地の撮影点）の確定、松田の公表日との差異の原因分析（未解決のまま継続）、岩屋の工事・安全境界、飛島の早朝の立入境界、高洲の樹冠・設備高、天王寺の建物遮蔽を継続。国交省「関東の富士見百景」の他地点の日付目安も拡充候補とする。作業は研究専用ブランチ内のみ。

## 再現

Python 3.12、astronomy-engine==2.1.19。第3・8・9・10・11回の研究フォルダーを同じ親に置く。地理院標高タイルは https://cyberjapandata.gsi.go.jp/xyz/dem/14/{x}/{y}.txt から sakurajima_dem_manifest.csv の17枚を取得し、桜島側9枚を sakurajima/、福山側8枚を fukuyama/ の各サブフォルダーへ x_y.txt として置き、SHA-256を確認する（福山側のうち1枚は海上タイルで取得不可）。

```sh
mkdir -p /tmp/scenic-r12
python registry_r12.py
python stage_trial_r12.py
python opportunity_trial.py
python sakurajima.py <タイルフォルダー> /tmp/scenic-r12
```

各CSVはバイト比較で照合できる。
