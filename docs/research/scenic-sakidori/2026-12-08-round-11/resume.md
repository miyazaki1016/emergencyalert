# 第11回 中断・復帰記録

起点f2dc8b9b3857162463d0efd7f73eb14d09fcd195は研究ブランチ取得時HEADと一致。第10回20ファイル・台帳126行と再現手順を取得。main 02b4fe4c38404698391d21f648f34f5ccfc527ec のAGENTS、開発履歴索引・台帳、VISION-021、製品憲章、WORK_RESUMEを確認。PR #464の原本照合はREVIEW_RECORDED。 [照合出力](preflight.json)

| 指標 | 第10回 | 第11回 |
|---|---:|---:|
| 台帳行 | 126 | 127 |
| 既知の重複1組を除く候補 | 125 | 126 |
| 条件付き計算可能 | 7 | 7 |
| 条件不足 | 107 | 108 |
| 計算対象外 | 12 | 12 |
| A・場所と季節の案内可能 | 1 | 2 |
| A・公式の特定日時の案内可能 | 0 | 1 |
| B・独自計算の特定日時の公開案内可能 | 0 | 0 |

案内区分は台帳の計算可否から独立。今回の季節2件と公式開催日時1件は別の場所。米子は季節案内を維持、霧島の中茶屋を追加、本栖湖は公式通常枠のみ。新規の惣陣ヶ丘公園は条件不足。広域索引の米子SKY-0111と天守台SKY-0049は既知の1組。

[台帳](national_registry.csv) · [47都道府県](prefecture_progress.csv) · [公式・重点資料](official_and_fields.md) · [米子・松田検証](ridge_validation.md) · [経路・接続仕様と判定](routes_and_engines.md)

次は米子の測地・標高実測、稜線に対する写真上の太陽位置と時分秒、秋の公式開催日の確認。松田の当時設定と観望対象の復元。中茶屋の具体視点、岩屋の工事・歩行動線、飛島の早朝の漁港境界、高洲の樹冠、天王寺の建物遮蔽を継続。公式情報の差し替えと研究候補の状態を再確認する。作業は研究専用ブランチ内。

## 再現

Python 3.12、astronomy-engine==2.1.19。第9・10回等の研究フォルダーを同じ親に置く。地理院標高タイルは https://cyberjapandata.gsi.go.jp/xyz/dem/14/{x}/{y}.txt からdem_manifest.csvの9枚を取得、x_y.txtとしSHA-256を確認。

```sh
mkdir -p /tmp/scenic-r11
python daisen.py profile /tmp/scenic-r11 daisen_profile.csv
python matsuda_focus.py /tmp/scenic-r11/matsuda_focus.csv
python registry_r11.py /tmp/scenic-r11/national_registry.csv
python stage_trial.py /tmp/scenic-r11/stage_trial.csv
```

原本DEMで `python daisen.py <タイルフォルダー> /tmp/scenic-r11` を実行すれば稜線を再生成できる。各CSVはバイト比較。
