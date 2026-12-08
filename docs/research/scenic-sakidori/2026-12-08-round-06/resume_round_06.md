# 第6回 中断・復帰記録

起点 `bcd2a96b29109f59c013d900324f71f4dd2a3a4c`、中間保存 `09db552e253aa6dc8fcc4602d7dabbc9b35b0cf8`。中間の4ファイルはGitHubからfetchし同一バイト、ツリー `b204c7713e483efe1296c532a4081b6149fd5289` を確認。第1〜5回の105件を継承し5件追加、累計110件（比較例を含む）。研究専用ブランチにのみ書き込む。main `02b4fe4c38404698391d21f648f34f5ccfc527ec` の #464 基礎台帳も読み取りで照合。同資料の候補15件は独立母集団として足さない。

- [続きの候補台帳](candidate_delta.csv) · [写真・地域・到達ログ](discovery.md)
- [計算報告](annual_research.md) · [年間結果](annual_events.csv) · [計算量](annual_benchmark.csv)
- [公開地理データ比較](landmark_data_comparison.csv) · [高洲・飛島の確認](field_checks.md) · [気象照合と運用](operations.md)

次の順で復帰する。公開案内に使える候補、現地検証済み候補はいずれも今回0。

1. 高洲の西南西で園路トレースを管理者の最新版と照合し、視線の高さに達する樹木・工作物を現地または高さ付きデータで確認。飛島は舘岩を除外し、港湾の歩行可否と標高・現況遮蔽物を特定。36標本までのDEM欠損や狭い遮蔽物も残る。
2. 瀬戸大橋の月は2024-07-21の撮影文、アンローダー、橋脚と稜線から県・撮影点を絞る。撮影地の確定前に立入可と推定しない。岩手は夏至作例の撮影時刻と視線、福井は潮位と岸壁、三重は月出作例の日付を追跡。画像未到達県を含む個別原本の探索は継続。第6回検索ログと既存47県表を利用し、同じ一般検索を繰り返さない。
3. 仮想7視点は対象の正確な部位と実在の公開歩道・施設に置換。公表例と計算上の重なりの一致を比較し、遮蔽、月の位相と昼光、地平屈折を次段で検証する。年間探索は行政区とメッシュで層化し、日を粗走査する。固定24日で進める判断は保留。狭い開口と複数地物の形状も追加する。

## 再現

Python 3.12、astronomy-engine==2.1.19、shapely==2.1.2、numpy==2.5.5。第3～5回と同じ親ディレクトリの第6回から実行。

```sh
python annual_scan.py --out /tmp/scenic-r6-replay
python geometry_benchmark.py > /tmp/scenic-r6-replay/geometry_benchmark.json
python tobishima_windows.py > /tmp/scenic-r6-replay/tobishima_windows.json
cmp annual_events.csv /tmp/scenic-r6-replay/annual_events.csv
cmp tobishima_windows.json /tmp/scenic-r6-replay/tobishima_windows.json
```

年間ベンチは最初の8列（観賞候補件数と呼び出し数）を比較。時間は測定環境によって変わる。空間索引・暦共有JSONの秒数2項目も同様に変動する。画像の再転載、データの一括転用、製品実装、DB・main・本番・監視の変更は研究範囲外。
