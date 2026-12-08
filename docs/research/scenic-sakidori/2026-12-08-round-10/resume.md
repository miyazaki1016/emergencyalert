# 第10回 中断・復帰記録

起点5bb610b1ae7e5d876841520672807a9245dc6ae9は研究ブランチ取得時HEADと一致。第9回の台帳125行・コード・再現記録、最新main 02b4fe4c38404698391d21f648f34f5ccfc527ec のAGENTS、履歴索引・台帳、VISION-021、製品憲章、WORK_RESUMEを確認。PR #464の既存候補群を引き継いでREVIEW_RECORDED。 [照合](preflight.json)

[全国台帳と案内判定](public_and_quality.md) · [重点3地域](field_review.md) · [稜線と形状](shape_and_matsuda.md) · [案内仕様](visitor_spec.md)

次は米子の最新の開放状況・交通・イベント日と、天守台での山の見かけの対象位置を確かめる。松田町の当時の測地系・カシミール3D設定と、稜線と山頂のどの部分を観賞対象としたかは未解決。東峰村の鳥居は道路と参道の立入範囲、高洲は樹冠と工作物、飛島は早朝の通行境界、天王寺は芝生と展望方向の建物実高を確認。今回の保存先は研究専用ブランチ。

## 再現

Python 3.12、astronomy-engine==2.1.19。前回までの研究フォルダーを同じ親に置く。標高タイルのURLは https://cyberjapandata.gsi.go.jp/xyz/dem/14/{x}/{y}.txt。dem_manifest.csvの9枚を x_y.txt で保存、SHA-256一致を確認して任意でプロファイルを再生成できる。取得できない場合も保存済みプロファイルを比較入力として再現可能。

```sh
mkdir -p /tmp/scenic-r10
python ridge.py profile /tmp/scenic-r10 ridge_profile.csv
python shape.py /tmp/scenic-r10/shape.csv
python yonago.py /tmp/scenic-r10/yonago.csv
python registry_r10.py /tmp/scenic-r10
```

出力CSVはバイト比較。元標高タイルが取得できる場合は `python ridge.py <入力ディレクトリ> /tmp/scenic-r10` で稜線も比較。
