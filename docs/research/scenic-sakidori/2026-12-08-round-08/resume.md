# 第8回 中断・復帰記録

起点3ffbd796f44114bedb62593a4a52b1cd3616500cは研究ブランチ取得時のHEADと一致。最新main 02b4fe4c38404698391d21f648f34f5ccfc527ecのAGENTS・履歴索引・開発台帳・VISION-021・製品憲章・WORK_RESUME、第7回の116行、コード、検証・復帰資料を取得。着手前照合はPR #464原本を評価してREVIEW_RECORDED。 [照合出力](preflight.json)

- [更新台帳](national_registry.csv) · [47県追加検索](prefecture_progress.csv) · [品質・重点地点](field_and_quality.md)
- [連続探索の結果](continuous_validation.md) · [登録方式](registry_spec.md) · [Muse差異と修正案](muse_proposal.md)

次は接触候補区間の複数極小と0.5秒未満の境界の安定性、低高度の屈折・形状切替、松田町公表値と現行計算の日付差の原因を検証。既存候補のカメラ位置、視点標高・対象部位を引き続き補完。高洲は園路の工作物と秋の樹冠、飛島は管理者の通行可能境界を取得するまで案内保留。現地確認済み新規候補は0。

## 再現

Python 3.12、astronomy-engine==2.1.19。第3～7回フォルダーを同じ親に置き、本ディレクトリから実行。

```sh
python experiment.py /tmp/scenic-r8
python matsuda.py /tmp/scenic-r8/matsuda_results.csv
python registry_r8.py /tmp/scenic-r8/national_registry.csv
```

synthetic.csv、field_windows.csv、matsuda_results.csv、national_registry.csvをバイト比較。timing.csvは秒数3列を除き比較。調査・研究ブランチの範囲内で作業。
