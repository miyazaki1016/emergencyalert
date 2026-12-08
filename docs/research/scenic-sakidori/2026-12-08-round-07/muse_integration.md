# Muse成果との照合

指定された `docs/scenic-sakidori-registry` は GitHub のブランチ一覧に表示されず、コミットAPIで422。参照できた [main #464の候補台帳](https://github.com/miyazaki1016/emergencyalert/blob/02b4fe4c38404698391d21f648f34f5ccfc527ec/docs/research/scenic-sakidori/candidate-registry.md) の15件を [照合表](muse_crosswalk.csv) に保持した。#464 の PR head a77fedc84 も取得し、台帳ファイルは main の収録版と差分なし。未取得の指定ブランチ独自差分は評価していない。

統合案はランドマークの対象部位、視点または範囲、現象、撮影記録のIDを分離し、Muse IDとWork IDを別名として保存する。公表カレンダー・撮影・計算結果は出典ごとの観測レコードとする。視点の代理座標は撮影座標欄に昇格させず、同じ場所の同じ天体でも現象や視点が異なれば別レコードにする。時刻の差、合成、立入、測地系の履歴は採否とともに保持する。4件は区域重複、4件は写真同一または同一候補、1件は区域が別、6件は名称一致未確認。Museの15件をWork総数に一括加算しない。
