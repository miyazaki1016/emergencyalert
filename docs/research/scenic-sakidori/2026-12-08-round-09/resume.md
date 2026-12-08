# 第9回 中断・復帰記録

起点 dfdf654af9ae8d4ce32e261d34f460cb5dc19808 が研究ブランチ取得時のHEADと一致。第8回19ファイルと台帳123行を取得。main 02b4fe4c38404698391d21f648f34f5ccfc527ecのAGENTS、開発履歴索引・台帳、VISION-021と製品憲章、WORK_RESUMEを確認。PR #464の登録と舞浜の近似試算を再利用する判断を記録し着手前照合はREVIEW_RECORDED。 [照合](preflight.json)

| 集計 | 第8回 | 第9回 |
|---|---:|---:|
| 台帳行数 | 123 | 125 |
| 既知の重複を除いた候補数 | 122 | 124 |
| 条件付き計算可能 | 6 | 6 |
| 条件不足 | 106 | 107 |
| 計算対象外（比較・既知の重複など） | 11 | 12 |
| 公開案内可能 | 0 | 0 |

既知の重複はSKY-0049とSKY-0111。47県の検索語と取得結果を保存。個別原本精査の完了件数とは区別する。1件は撮影日を確認した同一構図、1件は比較資料として追加。既存の撮影視点を新たに確定した例は0。

[台帳](national_registry.csv) · [47県進捗](prefecture_progress.csv) · [精度と松田町](analysis.md) · [発見と重点地点](discovery_and_field.md) · [公開案内基準](publication_criteria.md)

次は松田町の当時の地図・カシミール3D設定・稜線と現地観測の照合。通天閣は公園の実際の立ち位置とビル遮蔽、飛島は港の早朝通行境界、高洲は樹冠と工作物を確認する。複数極小の探索は、所定の傾き上界が取れない形状切替や低空の屈折、未解決葉を縮めた際の安定性を検証する。県別の撮影元と測定可能な公開場所の原本調査は続く。

## 再現

Python 3.12とastronomy-engine==2.1.19。既存研究を同じ親階層に配置し、このディレクトリから実行。

```sh
mkdir -p /tmp/scenic-r9
python stress.py /tmp/scenic-r9/stress.csv
python matsuda_sensitivity.py /tmp/scenic-r9/matsuda_sensitivity.csv
python discovery.py /tmp/scenic-r9/discovery.csv
python build_registry.py /tmp/scenic-r9/national_registry.csv
```

stress.csvは末尾の計測時間2列を除いて比較。その他は保存版とバイト比較。保存先は研究専用ブランチ。
