# research/town-boundaries-214

**目的：** 未確認

**実装状態：** mainとの差分を収録。差分ゼロも記録

**検証の扱い：** 未確認

**PR状態：** PR未関連のブランチ差分

**main統合：** 未確認

**本番反映：** 未確認

**残課題：** 未確認

**次の作業：** 関連PR・mainとの同等実装を照合。ブランチの存在だけで未完成扱いしない

根拠取得日時 (UTC)：2026-12-28T08:04:51.620180+00:00


## 実際の変更処理（コードから抽出）

差分・ソースを参照

- [research/town-boundaries/README.md](https://github.com/miyazaki1016/emergencyalert/blob/3a33dd320d524fb5f7bcebb6873657de1cdddd86/research/town-boundaries/README.md)：全文
- [research/town-boundaries/manifest.json](https://github.com/miyazaki1016/emergencyalert/blob/3a33dd320d524fb5f7bcebb6873657de1cdddd86/research/town-boundaries/manifest.json)：サイズ上限120KB・原本リンク参照
- [research/town-boundaries/town-boundaries-v2020-2026-12-27.2.zip](https://github.com/miyazaki1016/emergencyalert/blob/3a33dd320d524fb5f7bcebb6873657de1cdddd86/research/town-boundaries/town-boundaries-v2020-2026-12-27.2.zip)：対象外（秘密情報候補／非テキスト）
- [research/town-boundaries/town-boundaries-v2020-2026-12-27.3.zip](https://github.com/miyazaki1016/emergencyalert/blob/3a33dd320d524fb5f7bcebb6873657de1cdddd86/research/town-boundaries/town-boundaries-v2020-2026-12-27.3.zip)：対象外（秘密情報候補／非テキスト）
- [research/town-boundaries/town-boundaries-v2020-2026-12-27.zip](https://github.com/miyazaki1016/emergencyalert/blob/3a33dd320d524fb5f7bcebb6873657de1cdddd86/research/town-boundaries/town-boundaries-v2020-2026-12-27.zip)：対象外（秘密情報候補／非テキスト）
- [research/town-boundaries/unknown.json](https://github.com/miyazaki1016/emergencyalert/blob/3a33dd320d524fb5f7bcebb6873657de1cdddd86/research/town-boundaries/unknown.json)：全文
- [research/town-boundaries/work/build.py](https://github.com/miyazaki1016/emergencyalert/blob/3a33dd320d524fb5f7bcebb6873657de1cdddd86/research/town-boundaries/work/build.py)：全文
- [research/town-boundaries/work/build_v2.py](https://github.com/miyazaki1016/emergencyalert/blob/3a33dd320d524fb5f7bcebb6873657de1cdddd86/research/town-boundaries/work/build_v2.py)：全文
- [research/town-boundaries/work/build_v3.py](https://github.com/miyazaki1016/emergencyalert/blob/3a33dd320d524fb5f7bcebb6873657de1cdddd86/research/town-boundaries/work/build_v3.py)：全文
- [research/town-boundaries/work/download.py](https://github.com/miyazaki1016/emergencyalert/blob/3a33dd320d524fb5f7bcebb6873657de1cdddd86/research/town-boundaries/work/download.py)：全文
- [research/town-boundaries/work/verify.py](https://github.com/miyazaki1016/emergencyalert/blob/3a33dd320d524fb5f7bcebb6873657de1cdddd86/research/town-boundaries/work/verify.py)：全文
- [research/town-boundaries/work/verify_v2.py](https://github.com/miyazaki1016/emergencyalert/blob/3a33dd320d524fb5f7bcebb6873657de1cdddd86/research/town-boundaries/work/verify_v2.py)：全文
- [research/town-boundaries/work/verify_v3.py](https://github.com/miyazaki1016/emergencyalert/blob/3a33dd320d524fb5f7bcebb6873657de1cdddd86/research/town-boundaries/work/verify_v3.py)：全文

## 検証実行の事実

| ワークフロー | 結果 | 対象SHA |
| --- | --- | --- |
| 実行証拠未取得 | 未確認 | — |

## 当時の説明・結論（原文。作者の主張と実測を区別）

```text

```

## ソース・テスト・資料の抜粋（実行はしない）

### research/town-boundaries/README.md

```text
diff --git a/research/town-boundaries/README.md b/research/town-boundaries/README.md
new file mode 100644
index 000000000..52fc99aa9
--- /dev/null
+++ b/research/town-boundaries/README.md
@@ -0,0 +1,161 @@
+# さきどり 全国町丁・字等境界データセット
+
+全国の町丁目（町丁・字等）ポリゴンを、市区町村単位のTopoJSON（gzip）で自前保存したデータセット。
+大雨予測タイルとの照合、GPS地点→町名判定、MY登録地域周辺の詳細表示に使う。
+
+## 中身
+
+- `v2020-2026-12-27.3/` — 版付きデータ本体(現行固定版)。旧版 `v2020-2026-12-27/`・`v2020-2026-12-27.2/` は独立QAでinvalid geometry等が見つかったため採用しない(.2は量子化整数グリッド検査で角田浜151080250の1件が自己交差)
+  - `<市区町村コード5桁>.topojson.gz` — 市区町村ごとの町丁・字等ポリゴン（例: `13108.topojson.gz` = 東京都江東区）
+  - `manifest.json` — 出典・ライセンス・取得日・形状数・総容量・最大ファイル・市区町村インデックス（コード→都道府県名/市区町村名/形状数/容量/SHA-256/簡略化水準）、原47 ZIPのSHA-256・CRS・件数、浜松旧区→新区対応表
+  - `unknown.json` — 町名判定不能（UNKNOWN）形状の一覧と理由。形状自体は削除せず本体に保持
+- `work/` — 構築スクリプト（`download.py` 取得、`build.py` 変換、`verify.py` 検証）と取得元zip（`work/raw/`）
+
+各ファイルはTopoJSONで、`objects.towns` に町丁・字等ごとのジオメトリが入る。
+属性は2つだけ:
+
+| 属性 | 内容 |
+|---|---|
+| `code` | 町丁・字等コード（KEY_CODE、文字列のまま保持。9桁=市区町村5桁+4桁、11桁=市区町村5桁+6桁。2桁等の非標準コードも原データどおり。整数化しないこと） |
+| `name` | 町丁・字等名（S_NAME、例: `塩浜一丁目`。空名298件は原データどおり空） |
+| `unknown` / `unknown_reason` | 付いている形状は町名判定不能（UNKNOWN）。空名・非標準コード等。形状は消さず保持するので、判定時は「町名なし/判定不能」として扱い、安全・該当なしと断定しない |
+
+簡略化: 共有境界を保ったままアーク単位で約25m（Douglas-Peucker）+量子化。
+大雨予測z10タイルのピクセル（約124m）に対して境界ずれは最大で約1/5。
+ただし25m簡略化で自己交差等のinvalid geometryが出る市区町村（272市区町村・363形状）では、
+簡略化を段階的に弱め（12.5m→…→0m、必要なら量子化も細かく）て、量子化整数グリッドと緯度経度デコード後の両方で全形状が有効になる水準を市区町村ごとに採用した。
+市区町村ごとの水準はmanifestの `index.<コード>.simplify_eps_m` / `prequantize` を参照。
+
+## 出典・ライセンス（表示必須）
+
+サイト等で使うときは、次の出典表示を置くこと。
+
+> 総務省 令和2年国勢調査 小地域（町丁・字等）境界データ（政府統計の総合窓口 e-Stat）をさきどりで加工
+
+- 元データ: e-Stat統計GIS 令和2年国勢調査 小地域（町丁・字等）境界（Shapefileを直接取得して加工）
+- ライセンス: e-Stat利用規約・統計GIS利用規約に従う。出典・加工表示必須
+- 参考資料: CODH Geoshape 国勢調査町丁・字等別境界データセット（doi:10.20676/00000450）。本データセットの入力ではない
+- 注意: 境界は2020年国勢調査の**調査区境界**。住居表示の実際の町丁・字境界・名称と一致しない場合がある。
+  表示は「○○付近」等の曖昧さ回避とセットにすること（下記fallback）。
+
+## 使い方
+
+### 1. 市区町村を特定してから読む
+
+全国分を一度に読まない。先に既存のN03市区町村境界（自前Storage保存済み）で
+地点・雨域が属する市区町村コードを絞り、その市区町村のファイルだけを読む。
+
+~~~js
+// 例: 江東区 (13108) の町丁目を読む
+const res = await fetch(`/town-boundary/v2020-2026-12-27.3/13108.topojson.gz`);
+const topo = await res.json(); // サーバーがContent-Encoding: gzipを付ける場合
+// topojson-client で GeoJSON 化
+import { feature } from "topojson-client";
+const towns = feature(topo, topo.objects.towns); // FeatureCollection
+~~~
+
+gzipをそのまま配信できない環境では、取得後に展開してからJSONとして読む。
+最大ファイルでも数百KB級（manifestの `largest_file` 参照）なので、市区町村単位なら軽い。
+
+### 2. 点 → 町名判定（GPS現在地など）
+
+1. N03で市区町村を特定し、その市区町村ファイルを読む
+2. 各町丁目ポリゴンに point-in-polygon 判定（Turf.js `booleanPointInPolygon` 等）
+3. 判定結果の扱い:
+   - 1件だけ当たる → その町名（ただし境界付近なら「付近」）
+   - 複数当たる／境界上／どれにも当たらない → 近傍候補を出して「○○付近」と表示する
+   - ファイルが無い・読めない → UNKNOWN（判定不能）。「該当なし＝安全」と断定しない
+
+境界は調査区基準で実際の町境とずれる場所があるため、境界から約25〜50m以内は
+「付近」表示が安全側。
+
+### 3. 雨域ポリゴン／タイルとの照合（全国大雨予報）
+
+1. z10タイルで強雨footprint（雨域）を確定する
+2. N03で雨域にかかる市区町村を絞る
+3. その市区町村の町丁目ファイルだけ読み、雨域と各町丁目ポリゴンの交差を判定する
+4. 交差した町丁目名を出す。境界をまたぐ場合は両方出す（例: 塩浜一丁目と二丁目の両方）。
+   曖昧な場合は「塩浜付近」のように丸めて出す（下記）
+
+### 4. 丁目丸め（表示用）
+
+元データは丁目単位で保持し、丸めは表示のときだけ行う。
+同じ町名で丁目だけ違うものが複数当たったとき、または丁目まで断定できないときに使う。
+
+丸め規則（名称処理）:
+
+- 末尾の `一丁目`〜`十丁目`、`1丁目`〜`10丁目` 等（漢数字・算用数字+丁目）を落とす
+  - 例: `塩浜一丁目` + `塩浜二丁目` → `塩浜`
+  - 例: `丸の内一丁目` → `丸の内`
+- 丁目が無い名前はそのまま（例: `大字○○`、`○○町`）
+- 丸めた結果が空になる・別の町と衝突する場合は丸めない
+- 丸めた表示には「付近」を付けるのが基本形（例: `塩浜付近`）
+
+参考実装（JavaScript）:
+
+~~~js
+const KANJI_NUM = "一二三四五六七八九十";
+function roundChome(name) {
+  const m = name.match(new RegExp(`^(.+?)[${KANJI_NUM}0-9]+丁目$`));
+  return m ? m[1] : name;
+}
+// roundChome("塩浜一丁目") === "塩浜"
+// roundChome("塩浜二丁目") === "塩浜"
+~~~
+
+注意: `一丁目` のような名前自体が町名の一部でないか、丸め先が実在の別町名と
+重ならないかは、市区町村内で丸め結果の重複をチェックしてから使うこと。
+丸めは同一市区町村内かつ枝番（丁目）だけ違う候補同士でのみ行い、実在名と衝突する場合は元の名前を保持する。
+上記regex単体で採用せず、重複・衝突チェックとセットで使うこと。
+GPS判定では点だけでなく精度円・境界25〜50m・近隣自治体・同名/異名を考慮し、不明はUNKNOWNとする。
+GPS座標を外部逆引きAPIに渡さないこと。町名表示は参考であり、実際の住所・安全の保証ではない。
+
+### 5. 浜松市の区再編（旧7区→新3区）
+
+本データは2020年国勢調査時点の旧7区（22131中区・22132東区・22133西区・22134南区・22135北区・22136浜北区・22137天竜区）で収録。
+浜松市は2024年1月1日に新区（22138中央区・22139浜名区・22140天竜区）へ再編された。
+現行N03等の新区コードで絞る場合は、manifestの `hamamatsu_ward_reorganization.old_to_new` 対応表で旧区ファイル群を読むこと。
+旧北区は中央区と浜名区に分割されるため単純なコード置換は不可で、形状単位の照合が必要。
+
+## 更新
+
+国勢調査は5年毎。新しい境界データ（2025年版等）が出たら、
+`work/download.py` → `work/build.py` で新しい版ディレクトリを作り、
+manifestを照合してから版を切り替える。旧版は切り替え完了まで残す。
+欠損地域はUNKNOWNとして扱い、「雨なし・安全」を断定しない。
+
+## 構築記録（v2020-2026-12-27 実測）
+
+- 取得: 2026-12-27、e-Stat統計GISから47都道府県分Shapefileを都道府県単位で取得（失敗0）
+- 変換: 属性をコード+町名に削減、水面調査区（HCODE 8154）351件を除外、
+  市区町村単位に分割、TopoJSON化+アーク25m簡略化+量子化、gzip
+- 規模: 市区町村ファイル1,897件、総容量23,350,331バイト（約22.3MiB、gzip後）、
+  最大ファイルは岐阜市（21201）125,127バイト・2,142形状
+- 形状数: 原データ232,019件 → 収録231,668件。同一コードが複数ポリゴンに
+  分かれているものが11,043件あり、コード単位では220,625件。
+  Geoshape公称220,814件との差189件は定義差（水面調査区のみの町丁・字等）とみられる
+- 検証: 全1,897ファイル読み込みOK・エラー0、形状数合計がmanifestと一致、
+  江東区ファイル（157形状）に塩浜一丁目・塩浜二丁目が存在し、
+  各代表点のpoint-in-polygon判定が単独で当たること、共有境界上の点では
+  両候補が返ること（「付近」fallback対象）を確認（`work/verify.py`）
+- 本番DB/Storageへの書き込みは未実施。配置は別途承認後に版付きパスへ
+
+## 構築記録（v2020-2026-12-27.2 独立QA対応版 実測）
+
+独立QA（Issue #516）指摘への対応版。旧版からの変更:
+
+- invalid geometry: 25m簡略化時点で362形状（272市区町村）が自己交差等で無効だった。
+  市区町村ごとに簡略化を段階的に弱め（12.5/6.25/3.125/1.5625/0m、2市区町村は量子化prequantize=1000000も併用）、
+  全231,668形状が有効になる水準を採用。修復不能0件、形状の削除なし。
+  水準分布: 25m=1,625市区町村、12.5m=158、6.25m=72、3.125m=29、1.5625m=7、0m系=6（manifest参照）
+- 空名298件（うち2桁コード87件）は原データどおり保持し、`unknown`/`unknown_reason`属性と
+  `unknown.json`一覧でUNKNOWNとして明示。コード長は9桁79,197／11桁152,384／2桁87を実測し明記
+- 浜松旧7区→新3区の対応表をmanifestとREADMEに追加（旧北区は分割のため単純置換不可）
+- 出典を「総務省 令和2年国勢調査 小地域（町丁・字等）境界データ（e-Stat）をさきどりで加工」に訂正。
+  CODH Geoshapeは参考資料として区別
+- manifestに原47 ZIPのSHA-256・CRS（.prj、GCS_JGD_2011）・都道府県別件数（raw/kept/水面除外）を追加
+- 規模: 市区町村ファイル1,897件、総容量25,919,602バイト（gzip後）、
+  最大ファイルは郡山市（07203）155,470バイト・1,650形状
+- 検証（`work/verify_v2.py`）: 全ファイルの個別SHA-256・サイズ・件数照合、全形状の妥当性検査で
+  invalid 0件、空名298件・UNKNOWN298件を確認、塩浜一・二丁目の単独判定PASS
+- 本番DB/Storageへの書き込みは未実施。配置は別途承認後に版付きパスへ

```

### research/town-boundaries/manifest.json

```text
diff --git a/research/town-boundaries/manifest.json b/research/town-boundaries/manifest.json
new file mode 100644
index 000000000..0f20d6e4d
--- /dev/null
+++ b/research/town-boundaries/manifest.json
@@ -0,0 +1,24973 @@
+{
+ "dataset": "さきどり 全国町丁・字等境界データセット",
+ "version": "v2020-2026-12-27.3",
+ "source": "総務省 令和2年国勢調査 小地域(町丁・字等)境界データ(政府統計の総合窓口 e-Stat、dlserveyId=A002005212020、都道府県単位Shapefile)をさきどりで加工",
+ "source_url_pattern": "https://www.e-stat.go.jp/gis/statmap-search/data?dlserveyId=A002005212020&code=<都道府県2桁>&coordSys=1&format=shape&downloadType=5&datum=2011",
+ "attribution": "総務省 令和2年国勢調査 小地域(町丁・字等)境界データ(政府統計の総合窓口 e-Stat)をさきどりで加工",
+ "license": "e-Stat利用規約(https://www.e-stat.go.jp/terms-of-use)および統計GIS利用規約(https://www.e-stat.go.jp/gis-terms)に従う。出典・加工表示必須。",
+ "reference_only": "CODH Geoshape 国勢調査町丁・字等別境界データセット doi:10.20676/00000450 は参考資料。本データセットの入力ではない。",
+ "acquired": "2026-12-27",
+ "boundary_basis": "2020年国勢調査の調査区境界。住居表示の実際の町丁・字境界・名称と一致しない場合がある。町名表示は参考であり、実際の住所・安全を保証しない。",
+ "format": "市区町村単位TopoJSON (objects.towns)、アーク単位Douglas-Peucker簡略化(原則約25m、量子化整数グリッドと緯度経度デコード後の両方でinvalid geometryが出る市区町村は段階的に弱める。市区町村ごとの値はindex.simplify_eps_m/prequantize)、gzip圧縮",
+ "properties": {
+  "code": "町丁・字等コード(KEY_CODE、文字列のまま保持。9桁=市区町村5桁+4桁、11桁=市区町村5桁+6桁、2桁等の非標準コードも原データどおり保持)",
+  "name": "町丁・字等名(S_NAME。空名は原データどおり空)",
+  "unknown": "trueの形状は町名判定不能(UNKNOWN)。形状は削除せず保持する",
+  "unknown_reason": "empty_name / nonstandard_code_length / code_prefix_mismatch"
+ },
+ "filename": "<市区町村コード5桁>.topojson.gz",
+ "shapes_raw_total": 232019,
+ "shapes_kept_total": 231668,
+ "excluded": {
+  "water_8154": 351
+ },
+ "hcode_distribution": {
+  "8101": 231668,
+  "8154": 351
+ },
+ "source_invalid_fixed": 130,
+ "invalid_at_25m_total": 363,
+ "invalid_unrepaired_total": 0,
+ "validity_check": "全形状を量子化整数グリッドと緯度経度デコード後の両方でShapely is_valid検査。両方validになる簡略化/量子化条件を市区町村ごとに採用",
+ "simplify_eps_m_distribution": {
+  "25": 1625,
+  "3.125": 29,
+  "12.5": 158,
+  "0": 4,
+  "6.25": 74,
+  "1.5625": 7
+ },
+ "repaired_municipalities": [
+  {
+   "municipality_code": "01210",
+   "eps_m": 3.125,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "01371",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "01545",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "01661",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "02201",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "02202",
+   "eps_m": 0,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "02203",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "02205",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "02367",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "02406",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "02442",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "03201",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "03210",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "04105",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "04213",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "04401",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "04404",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "04406",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "04581",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "05201",
+   "eps_m": 3.125,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "05210",
+   "eps_m": 3.125,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "05212",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "06202",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "06203",
+   "eps_m": 1.5625,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "06204",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "06208",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "06213",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "06365",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "06401",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "06428",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "06461",
+   "eps_m": 1.5625,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "07201",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "07203",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "07204",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "07208",
+   "eps_m": 3.125,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "07301",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "07445",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "07466",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "07521",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "08201",
+   "eps_m": 0,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "08211",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "08212",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "08220",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "08221",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "08224",
+   "eps_m": 3.125,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "09201",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "09208",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "09301",
+   "eps_m": 0,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "10202",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "10203",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "10205",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "10208",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "11109",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "11110",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "11212",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "11245",
+   "eps_m": 3.125,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "11326",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "11327",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "12202",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "12204",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "12205",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "12206",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "12207",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "12212",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "12215",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "12219",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "12230",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "12234",
+   "eps_m": 3.125,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "12236",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "12239",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "12347",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "12421",
+   "eps_m": 3.125,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "12423",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "13102",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "13122",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "13201",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "13220",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "13224",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "14106",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "14109",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "14112",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "14135",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "14137",
+   "eps_m": 1.5625,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "14201",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "14204",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "14206",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "14218",
+   "eps_m": 12.5,
+   "prequantize": 1000000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "14342",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "14383",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "15101",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "15103",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "15107",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "15108",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "15202",
+   "eps_m": 3.125,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "15208",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "15211",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "15212",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "15213",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "15216",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "15217",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "15222",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "15227",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "16201",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "16202",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "16321",
+   "eps_m": 1.5625,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "17201",
+   "eps_m": 3.125,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "17202",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "18202",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "18423",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "18481",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "19212",
+   "eps_m": 3.125,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "19213",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "20209",
+   "eps_m": 3.125,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "21203",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "21204",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "21207",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "21210",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "21503",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "22101",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "22137",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "22203",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "22205",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "22206",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "22210",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "22211",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "22213",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "22214",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "23101",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "23111",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "23113",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "23114",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "23203",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "23207",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "23211",
+   "eps_m": 6.25,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code": "23216",
+   "eps_m": 12.5,
+   "prequantize": 100000,
+   "invalid_remaining": 0
+  },
+  {
+   "municipality_code
```

### research/town-boundaries/town-boundaries-v2020-2026-12-27.2.zip

```text
diff --git a/research/town-boundaries/town-boundaries-v2020-2026-12-27.2.zip b/research/town-boundaries/town-boundaries-v2020-2026-12-27.2.zip
new file mode 100644
index 000000000..37509a524
Binary files /dev/null and b/research/town-boundaries/town-boundaries-v2020-2026-12-27.2.zip differ

```

### research/town-boundaries/town-boundaries-v2020-2026-12-27.3.zip

```text
diff --git a/research/town-boundaries/town-boundaries-v2020-2026-12-27.3.zip b/research/town-boundaries/town-boundaries-v2020-2026-12-27.3.zip
new file mode 100644
index 000000000..2ce8e8907
Binary files /dev/null and b/research/town-boundaries/town-boundaries-v2020-2026-12-27.3.zip differ

```

### research/town-boundaries/town-boundaries-v2020-2026-12-27.zip

```text
diff --git a/research/town-boundaries/town-boundaries-v2020-2026-12-27.zip b/research/town-boundaries/town-boundaries-v2020-2026-12-27.zip
new file mode 100644
index 000000000..e57998b1f
Binary files /dev/null and b/research/town-boundaries/town-boundaries-v2020-2026-12-27.zip differ

```

### research/town-boundaries/unknown.json

```text
diff --git a/research/town-boundaries/unknown.json b/research/town-boundaries/unknown.json
new file mode 100644
index 000000000..c6ff054cf
--- /dev/null
+++ b/research/town-boundaries/unknown.json
@@ -0,0 +1,2092 @@
+{
+ "version": "v2020-2026-12-27.3",
+ "count": 298,
+ "items": [
+  {
+   "code": "022070252",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "02207",
+   "municipality": "青森県三沢市"
+  },
+  {
+   "code": "032150020",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "03215",
+   "municipality": "岩手県奥州市"
+  },
+  {
+   "code": "032150700",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "03215",
+   "municipality": "岩手県奥州市"
+  },
+  {
+   "code": "032150790",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "03215",
+   "municipality": "岩手県奥州市"
+  },
+  {
+   "code": "032150800",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "03215",
+   "municipality": "岩手県奥州市"
+  },
+  {
+   "code": "04",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "04203",
+   "municipality": "宮城県塩竈市"
+  },
+  {
+   "code": "04",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "04203",
+   "municipality": "宮城県塩竈市"
+  },
+  {
+   "code": "04",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "04203",
+   "municipality": "宮城県塩竈市"
+  },
+  {
+   "code": "04",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "04203",
+   "municipality": "宮城県塩竈市"
+  },
+  {
+   "code": "04",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "04203",
+   "municipality": "宮城県塩竈市"
+  },
+  {
+   "code": "04",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "04203",
+   "municipality": "宮城県塩竈市"
+  },
+  {
+   "code": "04",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "04203",
+   "municipality": "宮城県塩竈市"
+  },
+  {
+   "code": "04",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "04203",
+   "municipality": "宮城県塩竈市"
+  },
+  {
+   "code": "042050190",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "04205",
+   "municipality": "宮城県気仙沼市"
+  },
+  {
+   "code": "042120180",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "04212",
+   "municipality": "宮城県登米市"
+  },
+  {
+   "code": "045010010",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "04501",
+   "municipality": "宮城県涌谷町"
+  },
+  {
+   "code": "045010020",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "04501",
+   "municipality": "宮城県涌谷町"
+  },
+  {
+   "code": "045050030",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "04505",
+   "municipality": "宮城県美里町"
+  },
+  {
+   "code": "045050180",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "04505",
+   "municipality": "宮城県美里町"
+  },
+  {
+   "code": "052020860",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "05202",
+   "municipality": "秋田県能代市"
+  },
+  {
+   "code": "052020870",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "05202",
+   "municipality": "秋田県能代市"
+  },
+  {
+   "code": "052020880",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "05202",
+   "municipality": "秋田県能代市"
+  },
+  {
+   "code": "052020890",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "05202",
+   "municipality": "秋田県能代市"
+  },
+  {
+   "code": "052020900",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "05202",
+   "municipality": "秋田県能代市"
+  },
+  {
+   "code": "052020910",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "05202",
+   "municipality": "秋田県能代市"
+  },
+  {
+   "code": "052020920",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "05202",
+   "municipality": "秋田県能代市"
+  },
+  {
+   "code": "052020930",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "05202",
+   "municipality": "秋田県能代市"
+  },
+  {
+   "code": "052020940",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "05202",
+   "municipality": "秋田県能代市"
+  },
+  {
+   "code": "052020950",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "05202",
+   "municipality": "秋田県能代市"
+  },
+  {
+   "code": "052020960",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "05202",
+   "municipality": "秋田県能代市"
+  },
+  {
+   "code": "052020970",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "05202",
+   "municipality": "秋田県能代市"
+  },
+  {
+   "code": "052020980",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "05202",
+   "municipality": "秋田県能代市"
+  },
+  {
+   "code": "052020990",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "05202",
+   "municipality": "秋田県能代市"
+  },
+  {
+   "code": "054630290",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "05463",
+   "municipality": "秋田県羽後町"
+  },
+  {
+   "code": "062011540",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "06201",
+   "municipality": "山形県山形市"
+  },
+  {
+   "code": "062032710",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "06203",
+   "municipality": "山形県鶴岡市"
+  },
+  {
+   "code": "064010760",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "06401",
+   "municipality": "山形県小国町"
+  },
+  {
+   "code": "072010460",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "07201",
+   "municipality": "福島県福島市"
+  },
+  {
+   "code": "073620280",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "07362",
+   "municipality": "福島県下郷町"
+  },
+  {
+   "code": "074080010",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "07408",
+   "municipality": "福島県猪苗代町"
+  },
+  {
+   "code": "074080150",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "07408",
+   "municipality": "福島県猪苗代町"
+  },
+  {
+   "code": "074610090",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "07461",
+   "municipality": "福島県西郷村"
+  },
+  {
+   "code": "074820120",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "07482",
+   "municipality": "福島県矢祭町"
+  },
+  {
+   "code": "074820120",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "07482",
+   "municipality": "福島県矢祭町"
+  },
+  {
+   "code": "074820120",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "07482",
+   "municipality": "福島県矢祭町"
+  },
+  {
+   "code": "082030860",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "08203",
+   "municipality": "茨城県土浦市"
+  },
+  {
+   "code": "082040400",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "08204",
+   "municipality": "茨城県古河市"
+  },
+  {
+   "code": "082040400",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "08204",
+   "municipality": "茨城県古河市"
+  },
+  {
+   "code": "082050380",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "08205",
+   "municipality": "茨城県石岡市"
+  },
+  {
+   "code": "082360200",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "08236",
+   "municipality": "茨城県小美玉市"
+  },
+  {
+   "code": "082360540",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "08236",
+   "municipality": "茨城県小美玉市"
+  },
+  {
+   "code": "083020560",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "08302",
+   "municipality": "茨城県茨城町"
+  },
+  {
+   "code": "085420150",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "08542",
+   "municipality": "茨城県五霞町"
+  },
+  {
+   "code": "09",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "09208",
+   "municipality": "栃木県小山市"
+  },
+  {
+   "code": "10",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "10204",
+   "municipality": "群馬県伊勢崎市"
+  },
+  {
+   "code": "104490430",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "10449",
+   "municipality": "群馬県みなかみ町"
+  },
+  {
+   "code": "104490440",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "10449",
+   "municipality": "群馬県みなかみ町"
+  },
+  {
+   "code": "104490450",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "10449",
+   "municipality": "群馬県みなかみ町"
+  },
+  {
+   "code": "104490460",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "10449",
+   "municipality": "群馬県みなかみ町"
+  },
+  {
+   "code": "104490470",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "10449",
+   "municipality": "群馬県みなかみ町"
+  },
+  {
+   "code": "104490490",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "10449",
+   "municipality": "群馬県みなかみ町"
+  },
+  {
+   "code": "104490510",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "10449",
+   "municipality": "群馬県みなかみ町"
+  },
+  {
+   "code": "104490520",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "10449",
+   "municipality": "群馬県みなかみ町"
+  },
+  {
+   "code": "104490530",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "10449",
+   "municipality": "群馬県みなかみ町"
+  },
+  {
+   "code": "104490540",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "10449",
+   "municipality": "群馬県みなかみ町"
+  },
+  {
+   "code": "104490550",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "10449",
+   "municipality": "群馬県みなかみ町"
+  },
+  {
+   "code": "104490560",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "10449",
+   "municipality": "群馬県みなかみ町"
+  },
+  {
+   "code": "104490570",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "10449",
+   "municipality": "群馬県みなかみ町"
+  },
+  {
+   "code": "104490580",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "10449",
+   "municipality": "群馬県みなかみ町"
+  },
+  {
+   "code": "11",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "11230",
+   "municipality": "埼玉県新座市"
+  },
+  {
+   "code": "13",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "13402",
+   "municipality": "東京都青ヶ島村"
+  },
+  {
+   "code": "13",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "13402",
+   "municipality": "東京都青ヶ島村"
+  },
+  {
+   "code": "13",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "13402",
+   "municipality": "東京都青ヶ島村"
+  },
+  {
+   "code": "13",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "13199",
+   "municipality": "東京都"
+  },
+  {
+   "code": "131089990",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "13108",
+   "municipality": "東京都江東区"
+  },
+  {
+   "code": "131089990",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "13108",
+   "municipality": "東京都江東区"
+  },
+  {
+   "code": "13364001001",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "13364",
+   "municipality": "東京都神津島村"
+  },
+  {
+   "code": "134020020",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "13402",
+   "municipality": "東京都青ヶ島村"
+  },
+  {
+   "code": "14",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "14135",
+   "municipality": "神奈川県川崎市多摩区"
+  },
+  {
+   "code": "14",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "14201",
+   "municipality": "神奈川県横須賀市"
+  },
+  {
+   "code": "14",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "14201",
+   "municipality": "神奈川県横須賀市"
+  },
+  {
+   "code": "14",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "14201",
+   "municipality": "神奈川県横須賀市"
+  },
+  {
+   "code": "14",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "14201",
+   "municipality": "神奈川県横須賀市"
+  },
+  {
+   "code": "18",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "18501",
+   "municipality": "福井県若狭町"
+  },
+  {
+   "code": "203840050",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "20384",
+   "municipality": "長野県飯島町"
+  },
+  {
+   "code": "20385001013",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "20385",
+   "municipality": "長野県南箕輪村"
+  },
+  {
+   "code": "204090010",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "20409",
+   "municipality": "長野県平谷村"
+  },
+  {
+   "code": "20410001001",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "20410",
+   "municipality": "長野県根羽村"
+  },
+  {
+   "code": "20410001002",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "20410",
+   "municipality": "長野県根羽村"
+  },
+  {
+   "code": "20410001003",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "20410",
+   "municipality": "長野県根羽村"
+  },
+  {
+   "code": "20410001004",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "20410",
+   "municipality": "長野県根羽村"
+  },
+  {
+   "code": "20410001005",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "20410",
+   "municipality": "長野県根羽村"
+  },
+  {
+   "code": "204120010",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "20412",
+   "municipality": "長野県売木村"
+  },
+  {
+   "code": "20414001001",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "20414",
+   "municipality": "長野県泰阜村"
+  },
+  {
+   "code": "20414001002",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "20414",
+   "municipality": "長野県泰阜村"
+  },
+  {
+   "code": "204220100",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "20422",
+   "municipality": "長野県上松町"
+  },
+  {
+   "code": "204220110",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "20422",
+   "municipality": "長野県上松町"
+  },
+  {
+   "code": "204220120",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "20422",
+   "municipality": "長野県上松町"
+  },
+  {
+   "code": "20448001005",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "20448",
+   "municipality": "長野県生坂村"
+  },
+  {
+   "code": "22",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "22219",
+   "municipality": "静岡県下田市"
+  },
+  {
+   "code": "232210010",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "23221",
+   "municipality": "愛知県新城市"
+  },
+  {
+   "code": "232210020",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "23221",
+   "municipality": "愛知県新城市"
+  },
+  {
+   "code": "232210030",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "23221",
+   "municipality": "愛知県新城市"
+  },
+  {
+   "code": "232210040",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "23221",
+   "municipality": "愛知県新城市"
+  },
+  {
+   "code": "232210050",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "23221",
+   "municipality": "愛知県新城市"
+  },
+  {
+   "code": "232210060",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "23221",
+   "municipality": "愛知県新城市"
+  },
+  {
+   "code": "232210070",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "23221",
+   "municipality": "愛知県新城市"
+  },
+  {
+   "code": "232210080",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "23221",
+   "municipality": "愛知県新城市"
+  },
+  {
+   "code": "234470010",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "23447",
+   "municipality": "愛知県武豊町"
+  },
+  {
+   "code": "234470020",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "23447",
+   "municipality": "愛知県武豊町"
+  },
+  {
+   "code": "234470030",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "23447",
+   "municipality": "愛知県武豊町"
+  },
+  {
+   "code": "234470040",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "23447",
+   "municipality": "愛知県武豊町"
+  },
+  {
+   "code": "234470050",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "23447",
+   "municipality": "愛知県武豊町"
+  },
+  {
+   "code": "234470060",
+   "name": "",
+   "reason": "empty_name",
+   "municipality_code": "23447",
+   "municipality": "愛知県武豊町"
+  },
+  {
+   "code": "24",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "24472",
+   "municipality": "三重県南伊勢町"
+  },
+  {
+   "code": "24",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "24472",
+   "municipality": "三重県南伊勢町"
+  },
+  {
+   "code": "24",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "24472",
+   "municipality": "三重県南伊勢町"
+  },
+  {
+   "code": "24",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "24472",
+   "municipality": "三重県南伊勢町"
+  },
+  {
+   "code": "24",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "24215",
+   "municipality": "三重県志摩市"
+  },
+  {
+   "code": "24",
+   "name": "",
+   "reason": "empty_name,nonstandard_code_length",
+   "municipality_code": "24215",
+   "municipality": "三重県志摩市"
+  },
+  {
+  
```

### research/town-boundaries/work/build.py

```text
diff --git a/research/town-boundaries/work/build.py b/research/town-boundaries/work/build.py
new file mode 100644
index 000000000..eeb6d8758
--- /dev/null
+++ b/research/town-boundaries/work/build.py
@@ -0,0 +1,110 @@
+#!/usr/bin/env python3
+"""Build nationwide town (町丁・字等) boundary dataset, municipality-split TopoJSON.gz."""
+import zipfile, io, gzip, json, hashlib, os, sys, collections, datetime
+import shapefile
+from shapely.geometry import shape, mapping
+from shapely.validation import make_valid
+import topojson
+
+VERSION = "v2020-2026-12-27"
+OUT = os.path.join("..", VERSION)
+EPS_DEG = 25 / 111320.0  # ~25m in latitude degrees
+os.makedirs(OUT, exist_ok=True)
+
+stats = {
+    "total_shapes_raw": 0, "total_shapes_kept": 0,
+    "excluded": collections.Counter(), "hcode": collections.Counter(),
+    "files": [], "municipalities": 0, "invalid_fixed": 0, "empty": 0,
+}
+index = {}  # muni_code -> {name, pref, shapes, file, bytes_gz}
+
+for pref_i in range(1, 48):
+    pref = f"{pref_i:02d}"
+    zpath = f"raw/r2ka{pref}.zip"
+    if not os.path.exists(zpath):
+        print("MISSING", zpath); sys.exit(1)
+    zf = zipfile.ZipFile(zpath); base = f"r2ka{pref}"
+    r = shapefile.Reader(shp=io.BytesIO(zf.read(base + ".shp")),
+                         dbf=io.BytesIO(zf.read(base + ".dbf")),
+                         shx=io.BytesIO(zf.read(base + ".shx")), encoding="cp932")
+    fields = [f[0] for f in r.fields[1:]]; idx = {n: i for i, n in enumerate(fields)}
+    by_muni = collections.defaultdict(list)
+    muni_names = {}
+    for sr in r.iterShapeRecords():
+        rec = sr.record
+        stats["total_shapes_raw"] += 1
+        hcode = rec[idx["HCODE"]]
+        stats["hcode"][str(hcode)] += 1
+        # HCODE 8154 = 水面調査区 (water), 8155? keep all except water-only areas with no town name
+        name = (rec[idx["S_NAME"]] or "").strip()
+        if hcode == 8154:
+            stats["excluded"]["water_8154"] += 1
+            continue
+        geom = shape(sr.shape.__geo_interface__)
+        if geom.is_empty:
+            stats["empty"] += 1; continue
+        if not geom.is_valid:
+            geom = make_valid(geom); stats["invalid_fixed"] += 1
+            if geom.is_empty or geom.geom_type not in ("Polygon", "MultiPolygon"):
+                # extract polygonal parts
+                parts = [g for g in getattr(geom, "geoms", []) if g.geom_type in ("Polygon", "MultiPolygon")]
+                if not parts:
+                    stats["excluded"]["non_polygonal_after_fix"] += 1; continue
+                from shapely.ops import unary_union
+                geom = unary_union(parts)
+        muni = rec[idx["PREF"]] + rec[idx["CITY"]]
+        muni_names[muni] = (rec[idx["PREF_NAME"]], rec[idx["CITY_NAME"]])
+        by_muni[muni].append({
+            "type": "Feature",
+            "properties": {"code": rec[idx["KEY_CODE"]], "name": name},
+            "geometry": mapping(geom),
+        })
+        stats["total_shapes_kept"] += 1
+    for muni, feats in sorted(by_muni.items()):
+        fc = {"type": "FeatureCollection", "features": feats}
+        topo = topojson.Topology(fc, prequantize=100000, toposimplify=EPS_DEG,
+                                 object_name="towns", prevent_oversimplify=True)
+        s = topo.to_json()
+        gz = gzip.compress(s.encode(), 9, mtime=0)
+        fname = f"{muni}.topojson.gz"
+        with open(os.path.join(OUT, fname), "wb") as f:
+            f.write(gz)
+        pref_name, city_name = muni_names[muni]
+        index[muni] = {"prefecture": pref_name, "municipality": city_name,
+                       "shapes": len(feats), "file": fname, "bytes_gz": len(gz),
+                       "bytes_raw": len(s.encode()),
+                       "sha256": hashlib.sha256(gz).hexdigest()}
+        stats["files"].append((len(gz), muni, city_name, len(feats)))
+    stats["municipalities"] += len(by_muni)
+    print(pref, "done, muni total", stats["municipalities"], "kept", stats["total_shapes_kept"], flush=True)
+
+stats["files"].sort(reverse=True)
+total_gz = sum(f[0] for f in stats["files"])
+manifest = {
+    "dataset": "さきどり 全国町丁・字等境界データセット",
+    "version": VERSION,
+    "source": "e-Stat統計GIS 令和2年国勢調査 小地域(町丁・字等)境界データ (dlserveyId=A002005212020, 都道府県単位Shapefile)",
+    "source_url_pattern": "https://www.e-stat.go.jp/gis/statmap-search/data?dlserveyId=A002005212020&code=<都道府県2桁>&coordSys=1&format=shape&downloadType=5&datum=2011",
+    "related": "CODH Geoshape 国勢調査町丁・字等別境界データセット doi:10.20676/00000450",
+    "license": "CC BY 4.0 (Geoshape) / e-Stat利用規約。出典表示必須。",
+    "attribution": "『国勢調査町丁・字等別境界データセット』(CODH作成)「令和2年国勢調査町丁・字等別境界データ」(e-Stat)を加工",
+    "acquired": "2026-12-27",
+    "boundary_basis": "2020年国勢調査の調査区境界。住居表示の実際の町丁・字境界・名称と一致しない場合がある。",
+    "format": "市区町村単位TopoJSON (objects.towns)、アーク単位Douglas-Peucker簡略化 約25m、量子化prequantize=100000、gzip圧縮",
+    "properties": {"code": "町丁・字等コード(KEY_CODE)", "name": "町丁・字等名(S_NAME)"},
+    "filename": "<市区町村コード5桁>.topojson.gz",
+    "shapes_raw_total": stats["total_shapes_raw"],
+    "shapes_kept_total": stats["total_shapes_kept"],
+    "geoshape_public_count": 220814,
+    "excluded": dict(stats["excluded"]),
+    "hcode_distribution": dict(stats["hcode"]),
+    "invalid_fixed": stats["invalid_fixed"], "empty": stats["empty"],
+    "municipality_files": len(stats["files"]),
+    "total_bytes_gz": total_gz,
+    "largest_file": {"bytes_gz": stats["files"][0][0], "code": stats["files"][0][1],
+                     "municipality": stats["files"][0][2], "shapes": stats["files"][0][3]},
+    "index": index,
+}
+with open(os.path.join(OUT, "manifest.json"), "w") as f:
+    json.dump(manifest, f, ensure_ascii=False, indent=1)
+print(json.dumps({k: v for k, v in manifest.items() if k != "index"}, ensure_ascii=False, indent=1))

```

### research/town-boundaries/work/build_v2.py

```text
diff --git a/research/town-boundaries/work/build_v2.py b/research/town-boundaries/work/build_v2.py
new file mode 100644
index 000000000..61577b431
--- /dev/null
+++ b/research/town-boundaries/work/build_v2.py
@@ -0,0 +1,204 @@
+#!/usr/bin/env python3
+"""Build v2: adaptive simplification so decoded shapes stay valid; UNKNOWN kept, never dropped."""
+import zipfile, io, gzip, json, hashlib, os, sys, collections
+import shapefile
+from shapely.geometry import shape, mapping
+from shapely.validation import make_valid
+from shapely.ops import unary_union
+import topojson
+
+VERSION = "v2020-2026-12-27.2"
+OUT = os.path.join("..", VERSION)
+os.makedirs(OUT, exist_ok=True)
+EPS_LADDER = [(25,100000),(12.5,100000),(6.25,100000),(3.125,100000),(1.5625,100000),(0,100000),(1.5625,1000000),(0,1000000)]
+
+def decode_geoms(topo):
+    arcs = []
+    sx, sy = topo["transform"]["scale"]; tx, ty = topo["transform"]["translate"]
+    for arc in topo["arcs"]:
+        x = y = 0; pts = []
+        for dx, dy in arc:
+            x += dx; y += dy; pts.append((x * sx + tx, y * sy + ty))
+        arcs.append(pts)
+    def ring(idxs):
+        pts = []
+        for i in idxs:
+            a = arcs[i] if i >= 0 else list(reversed(arcs[~i]))
+            pts.extend(a[1:] if pts else a)
+        return pts
+    out = []
+    for g in topo["objects"]["towns"]["geometries"]:
+        if g["type"] == "Polygon":
+            coords = [ring(r) for r in g["arcs"]]
+        elif g["type"] == "MultiPolygon":
+            coords = [[ring(r) for r in p] for p in g["arcs"]]
+        else:
+            out.append((g.get("properties"), None)); continue
+        out.append((g.get("properties"), {"type": g["type"], "coordinates": coords}))
+    return out
+
+def count_invalid(topo_dict):
+    bad = []
+    for props, geom in decode_geoms(topo_dict):
+        if geom is None:
+            bad.append(props); continue
+        try:
+            g = shape(geom)
+        except Exception:
+            bad.append(props); continue
+        if g.is_empty or not g.is_valid:
+            bad.append(props)
+    return bad
+
+stats = collections.Counter()
+index = {}
+source_zips = []
+unknown_list = []
+eps_used = collections.Counter()
+invalid_at_25 = 0
+repaired_munis = []
+
+for pref_i in range(1, 48):
+    pref = f"{pref_i:02d}"
+    zpath = f"raw/r2ka{pref}.zip"
+    zbytes = open(zpath, "rb").read()
+    zf = zipfile.ZipFile(io.BytesIO(zbytes)); base = f"r2ka{pref}"
+    crs = zf.read(base + ".prj").decode("ascii", "replace").strip()
+    r = shapefile.Reader(shp=io.BytesIO(zf.read(base + ".shp")),
+                         dbf=io.BytesIO(zf.read(base + ".dbf")),
+                         shx=io.BytesIO(zf.read(base + ".shx")), encoding="cp932")
+    fields = [f[0] for f in r.fields[1:]]; idx = {n: i for i, n in enumerate(fields)}
+    by_muni = collections.defaultdict(list); muni_names = {}
+    pref_raw = pref_kept = pref_water = 0
+    for sr in r.iterShapeRecords():
+        rec = sr.record; pref_raw += 1; stats["raw"] += 1
+        hcode = rec[idx["HCODE"]]; stats[f"hcode_{hcode}"] += 1
+        if hcode == 8154:
+            pref_water += 1; stats["excluded_water_8154"] += 1; continue
+        name = (rec[idx["S_NAME"]] or "").strip()
+        code = str(rec[idx["KEY_CODE"]])
+        geom = shape(sr.shape.__geo_interface__)
+        if geom.is_empty:
+            stats["empty_source"] += 1
+            # keep as UNKNOWN placeholder? empty source has no shape; record only
+            unknown_list.append({"code": code, "name": name, "reason": "empty_source_geometry",
+                                 "municipality_code": rec[idx["PREF"]] + rec[idx["CITY"]]})
+            continue
+        if not geom.is_valid:
+            geom = make_valid(geom); stats["source_invalid_fixed"] += 1
+            if geom.geom_type not in ("Polygon", "MultiPolygon"):
+                parts = [g for g in getattr(geom, "geoms", []) if g.geom_type in ("Polygon", "MultiPolygon")]
+                if parts:
+                    geom = unary_union(parts)
+                else:
+                    unknown_list.append({"code": code, "name": name, "reason": "non_polygonal_after_make_valid",
+                                         "municipality_code": rec[idx["PREF"]] + rec[idx["CITY"]]})
+                    stats["non_polygonal"] += 1; continue
+        muni = rec[idx["PREF"]] + rec[idx["CITY"]]
+        muni_names[muni] = (rec[idx["PREF_NAME"]], rec[idx["CITY_NAME"]])
+        props = {"code": code, "name": name}
+        reasons = []
+        if not name: reasons.append("empty_name")
+        if len(code) not in (9, 11): reasons.append("nonstandard_code_length")
+        elif not code.startswith(muni): reasons.append("code_prefix_mismatch")
+        if reasons:
+            props["unknown"] = True
+            props["unknown_reason"] = ",".join(reasons)
+            unknown_list.append({"code": code, "name": name, "reason": ",".join(reasons),
+                                 "municipality_code": muni,
+                                 "municipality": rec[idx["PREF_NAME"]] + rec[idx["CITY_NAME"]]})
+            stats["unknown_flagged"] += 1
+        by_muni[muni].append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
+        pref_kept += 1; stats["kept"] += 1
+    source_zips.append({"prefecture_code": pref, "file": f"r2ka{pref}.zip",
+                        "bytes": len(zbytes), "sha256": hashlib.sha256(zbytes).hexdigest(),
+                        "crs_prj": crs, "shapes_raw": pref_raw, "shapes_kept": pref_kept,
+                        "excluded_water_8154": pref_water})
+    for muni, feats in sorted(by_muni.items()):
+        fc = {"type": "FeatureCollection", "features": feats}
+        chosen = None
+        for eps_m, pq in EPS_LADDER:
+            eps = eps_m / 111320.0 if eps_m else 0
+            topo = topojson.Topology(fc, prequantize=pq, toposimplify=eps,
+                                     object_name="towns", prevent_oversimplify=True)
+            topo_dict = json.loads(topo.to_json())
+            bad = count_invalid(topo_dict)
+            if eps_m == 25:
+                invalid_at_25 += len(bad)
+            if not bad:
+                chosen = (eps_m, pq, topo_dict, bad); break
+            chosen = (eps_m, pq, topo_dict, bad)
+        eps_m, pq, topo_dict, bad = chosen
+        eps_used[str(eps_m)] += 1
+        if eps_m != 25:
+            repaired_munis.append({"municipality_code": muni, "eps_m": eps_m, "prequantize": pq,
+                                   "invalid_remaining": len(bad)})
+        for props in bad:
+            unknown_list.append({"code": (props or {}).get("code"), "name": (props or {}).get("name"),
+                                 "reason": "invalid_geometry_unrepaired", "municipality_code": muni})
+            stats["invalid_unrepaired"] += 1
+        s = json.dumps(topo_dict, ensure_ascii=False, separators=(",", ":"))
+        gz = gzip.compress(s.encode(), 9, mtime=0)
+        fname = f"{muni}.topojson.gz"
+        with open(os.path.join(OUT, fname), "wb") as f:
+            f.write(gz)
+        pref_name, city_name = muni_names[muni]
+        index[muni] = {"prefecture": pref_name, "municipality": city_name,
+                       "shapes": len(feats), "file": fname, "bytes_gz": len(gz),
+                       "bytes_raw": len(s.encode()), "sha256": hashlib.sha256(gz).hexdigest(),
+                       "simplify_eps_m": eps_m, "prequantize": pq, "invalid_remaining": len(bad)}
+    print(pref, "kept", stats["kept"], "invalid@25 so far", invalid_at_25, flush=True)
+
+files = sorted(((v["bytes_gz"], k, v["municipality"], v["shapes"]) for k, v in index.items()), reverse=True)
+manifest = {
+    "dataset": "さきどり 全国町丁・字等境界データセット",
+    "version": VERSION,
+    "source": "総務省 令和2年国勢調査 小地域(町丁・字等)境界データ(政府統計の総合窓口 e-Stat、dlserveyId=A002005212020、都道府県単位Shapefile)をさきどりで加工",
+    "source_url_pattern": "https://www.e-stat.go.jp/gis/statmap-search/data?dlserveyId=A002005212020&code=<都道府県2桁>&coordSys=1&format=shape&downloadType=5&datum=2011",
+    "attribution": "総務省 令和2年国勢調査 小地域(町丁・字等)境界データ(政府統計の総合窓口 e-Stat)をさきどりで加工",
+    "license": "e-Stat利用規約(https://www.e-stat.go.jp/terms-of-use)および統計GIS利用規約(https://www.e-stat.go.jp/gis-terms)に従う。出典・加工表示必須。",
+    "reference_only": "CODH Geoshape 国勢調査町丁・字等別境界データセット doi:10.20676/00000450 は参考資料。本データセットの入力ではない。",
+    "acquired": "2026-12-27",
+    "boundary_basis": "2020年国勢調査の調査区境界。住居表示の実際の町丁・字境界・名称と一致しない場合がある。町名表示は参考であり、実際の住所・安全を保証しない。",
+    "format": "市区町村単位TopoJSON (objects.towns)、アーク単位Douglas-Peucker簡略化(原則約25m、invalid geometryが出る市区町村は段階的に弱める。市区町村ごとの値はindex.simplify_eps_m)、量子化prequantize=100000(修復不能な市区町村のみ1000000)、gzip圧縮",
+    "properties": {"code": "町丁・字等コード(KEY_CODE、文字列のまま保持。9桁=市区町村5桁+4桁、11桁=市区町村5桁+6桁、2桁等の非標準コードも原データどおり保持)",
+                   "name": "町丁・字等名(S_NAME。空名は原データどおり空)",
+                   "unknown": "trueの形状は町名判定不能(UNKNOWN)。形状は削除せず保持する",
+                   "unknown_reason": "empty_name / nonstandard_code_length / code_prefix_mismatch"},
+    "filename": "<市区町村コード5桁>.topojson.gz",
+    "shapes_raw_total": stats["raw"], "shapes_kept_total": stats["kept"],
+    "excluded": {"water_8154": stats["excluded_water_8154"]},
+    "hcode_distribution": {k[6:]: v for k, v in stats.items() if k.startswith("hcode_")},
+    "source_invalid_fixed": stats["source_invalid_fixed"],
+    "invalid_at_25m_total": invalid_at_25,
+    "invalid_unrepaired_total": stats["invalid_unrepaired"],
+    "simplify_eps_m_distribution": dict(eps_used),
+    "repaired_municipalities": repaired_munis,
+    "unknown_flagged_total": stats["unknown_flagged"],
+    "unknown_list_file": "unknown.json",
+    "municipality_files": len(index),
+    "total_bytes_gz": sum(f[0] for f in files),
+    "largest_file": {"bytes_gz": files[0][0], "code": files[0][1], "municipality": files[0][2], "shapes": files[0][3]},
+    "hamamatsu_ward_reorganization": {
+        "note": "浜松市は2024年1月1日に7区から3区へ再編。本データは2020年国勢調査時点の旧7区(22131〜22137)で収録。現行N03等の新区コード(22138中央区・22139浜名区・22140天竜区)で絞る場合は下表で旧区ファイル群を読むこと。旧北区は中央区と浜名区に分割されるため単純なコード置換は不可で、形状単位の照合が必要。",
+        "old_to_new": {
+            "22131": {"old": "中区", "new": ["22138 中央区"]},
+            "22132": {"old": "東区", "new": ["22138 中央区"]},
+            "22133": {"old": "西区", "new": ["22138 中央区"]},
+            "22134": {"old": "南区", "new": ["22138 中央区"]},
+            "22135": {"old": "北区", "new": ["22138 中央区", "22139 浜名区"], "split": True},
+            "22136": {"old": "浜北区", "new": ["22139 浜名区"]},
+            "22137": {"old": "天竜区", "new": ["22140 天竜区"]},
+        },
+        "source": "https://www.city.hamamatsu.shizuoka.jp/kikaku/kuseido/index.html",
+    },
+    "geoshape_public_count_note": "Geoshape公称220,814件との差は、水面調査区のみの町丁・字等の扱い等の定義差を含む可能性があり、水面除外だけが原因とは確定しない。",
+    "source_zips": source_zips,
+    "index": index,
+}
+with open(os.path.join(OUT, "manifest.json"), "w") as f:
+    json.dump(manifest, f, ensure_ascii=False, indent=1)
+with open(os.path.join(OUT, "unknown.json"), "w") as f:
+    json.dump({"version": VERSION, "count": len(unknown_list), "items": unknown_list}, f, ensure_ascii=False, indent=1)
+print(json.dumps({k: v for k, v in manifest.items() if k not in ("index", "source_zips", "repaired_municipalities")}, ensure_ascii=False, indent=1))
+print("repaired munis:", len(repaired_munis))

```

### research/town-boundaries/work/build_v3.py

```text
diff --git a/research/town-boundaries/work/build_v3.py b/research/town-boundaries/work/build_v3.py
new file mode 100644
index 000000000..e3375adb6
--- /dev/null
+++ b/research/town-boundaries/work/build_v3.py
@@ -0,0 +1,213 @@
+#!/usr/bin/env python3
+"""Build v3: adaptive simplification so shapes stay valid BOTH on quantized integer grid and after lon/lat decode; UNKNOWN kept, never dropped."""
+import zipfile, io, gzip, json, hashlib, os, sys, collections
+import shapefile
+from shapely.geometry import shape, mapping
+from shapely.validation import make_valid
+from shapely.ops import unary_union
+import topojson
+
+VERSION = "v2020-2026-12-27.3"
+OUT = os.path.join("..", VERSION)
+os.makedirs(OUT, exist_ok=True)
+EPS_LADDER = [(25,100000),(12.5,100000),(6.25,100000),(3.125,100000),(1.5625,100000),(0,100000),(12.5,1000000),(6.25,1000000),(3.125,1000000),(1.5625,1000000),(0,1000000),(0,2000000),(0,5000000),(0,10000000)]
+
+def decode_geoms(topo, integer_grid=False):
+    arcs = []
+    sx, sy = topo["transform"]["scale"]; tx, ty = topo["transform"]["translate"]
+    for arc in topo["arcs"]:
+        x = y = 0; pts = []
+        for dx, dy in arc:
+            x += dx; y += dy
+            pts.append((x, y) if integer_grid else (x * sx + tx, y * sy + ty))
+        arcs.append(pts)
+    def ring(idxs):
+        pts = []
+        for i in idxs:
+            a = arcs[i] if i >= 0 else list(reversed(arcs[~i]))
+            pts.extend(a[1:] if pts else a)
+        return pts
+    out = []
+    for g in topo["objects"]["towns"]["geometries"]:
+        if g["type"] == "Polygon":
+            coords = [ring(r) for r in g["arcs"]]
+        elif g["type"] == "MultiPolygon":
+            coords = [[ring(r) for r in p] for p in g["arcs"]]
+        else:
+            out.append((g.get("properties"), None)); continue
+        out.append((g.get("properties"), {"type": g["type"], "coordinates": coords}))
+    return out
+
+def count_invalid(topo_dict):
+    # valid on BOTH the quantized integer grid and after lon/lat decode
+    bad = []
+    seen_bad = set()
+    for integer_grid in (True, False):
+     for props, geom in decode_geoms(topo_dict, integer_grid=integer_grid):
+         key = ((props or {}).get('code'), (props or {}).get('name'))
+         if key in seen_bad:
+             continue
+         bad_geom = geom is None
+         if not bad_geom:
+             try:
+                 g = shape(geom)
+                 bad_geom = g.is_empty or not g.is_valid
+             except Exception:
+                 bad_geom = True
+         if bad_geom:
+             seen_bad.add(key); bad.append(props)
+    return bad
+
+stats = collections.Counter()
+index = {}
+source_zips = []
+unknown_list = []
+eps_used = collections.Counter()
+invalid_at_25 = 0
+repaired_munis = []
+
+for pref_i in range(1, 48):
+    pref = f"{pref_i:02d}"
+    zpath = f"raw/r2ka{pref}.zip"
+    zbytes = open(zpath, "rb").read()
+    zf = zipfile.ZipFile(io.BytesIO(zbytes)); base = f"r2ka{pref}"
+    crs = zf.read(base + ".prj").decode("ascii", "replace").strip()
+    r = shapefile.Reader(shp=io.BytesIO(zf.read(base + ".shp")),
+                         dbf=io.BytesIO(zf.read(base + ".dbf")),
+                         shx=io.BytesIO(zf.read(base + ".shx")), encoding="cp932")
+    fields = [f[0] for f in r.fields[1:]]; idx = {n: i for i, n in enumerate(fields)}
+    by_muni = collections.defaultdict(list); muni_names = {}
+    pref_raw = pref_kept = pref_water = 0
+    for sr in r.iterShapeRecords():
+        rec = sr.record; pref_raw += 1; stats["raw"] += 1
+        hcode = rec[idx["HCODE"]]; stats[f"hcode_{hcode}"] += 1
+        if hcode == 8154:
+            pref_water += 1; stats["excluded_water_8154"] += 1; continue
+        name = (rec[idx["S_NAME"]] or "").strip()
+        code = str(rec[idx["KEY_CODE"]])
+        geom = shape(sr.shape.__geo_interface__)
+        if geom.is_empty:
+            stats["empty_source"] += 1
+            # keep as UNKNOWN placeholder? empty source has no shape; record only
+            unknown_list.append({"code": code, "name": name, "reason": "empty_source_geometry",
+                                 "municipality_code": rec[idx["PREF"]] + rec[idx["CITY"]]})
+            continue
+        if not geom.is_valid:
+            geom = make_valid(geom); stats["source_invalid_fixed"] += 1
+            if geom.geom_type not in ("Polygon", "MultiPolygon"):
+                parts = [g for g in getattr(geom, "geoms", []) if g.geom_type in ("Polygon", "MultiPolygon")]
+                if parts:
+                    geom = unary_union(parts)
+                else:
+                    unknown_list.append({"code": code, "name": name, "reason": "non_polygonal_after_make_valid",
+                                         "municipality_code": rec[idx["PREF"]] + rec[idx["CITY"]]})
+                    stats["non_polygonal"] += 1; continue
+        muni = rec[idx["PREF"]] + rec[idx["CITY"]]
+        muni_names[muni] = (rec[idx["PREF_NAME"]], rec[idx["CITY_NAME"]])
+        props = {"code": code, "name": name}
+        reasons = []
+        if not name: reasons.append("empty_name")
+        if len(code) not in (9, 11): reasons.append("nonstandard_code_length")
+        elif not code.startswith(muni): reasons.append("code_prefix_mismatch")
+        if reasons:
+            props["unknown"] = True
+            props["unknown_reason"] = ",".join(reasons)
+            unknown_list.append({"code": code, "name": name, "reason": ",".join(reasons),
+                                 "municipality_code": muni,
+                                 "municipality": rec[idx["PREF_NAME"]] + rec[idx["CITY_NAME"]]})
+            stats["unknown_flagged"] += 1
+        by_muni[muni].append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
+        pref_kept += 1; stats["kept"] += 1
+    source_zips.append({"prefecture_code": pref, "file": f"r2ka{pref}.zip",
+                        "bytes": len(zbytes), "sha256": hashlib.sha256(zbytes).hexdigest(),
+                        "crs_prj": crs, "shapes_raw": pref_raw, "shapes_kept": pref_kept,
+                        "excluded_water_8154": pref_water})
+    for muni, feats in sorted(by_muni.items()):
+        fc = {"type": "FeatureCollection", "features": feats}
+        chosen = None
+        for eps_m, pq in EPS_LADDER:
+            eps = eps_m / 111320.0 if eps_m else 0
+            topo = topojson.Topology(fc, prequantize=pq, toposimplify=eps,
+                                     object_name="towns", prevent_oversimplify=True)
+            topo_dict = json.loads(topo.to_json())
+            bad = count_invalid(topo_dict)
+            if eps_m == 25:
+                invalid_at_25 += len(bad)
+            if not bad:
+                chosen = (eps_m, pq, topo_dict, bad); break
+            chosen = (eps_m, pq, topo_dict, bad)
+        eps_m, pq, topo_dict, bad = chosen
+        eps_used[str(eps_m)] += 1
+        if eps_m != 25:
+            repaired_munis.append({"municipality_code": muni, "eps_m": eps_m, "prequantize": pq,
+                                   "invalid_remaining": len(bad)})
+        for props in bad:
+            unknown_list.append({"code": (props or {}).get("code"), "name": (props or {}).get("name"),
+                                 "reason": "invalid_geometry_unrepaired", "municipality_code": muni})
+            stats["invalid_unrepaired"] += 1
+        s = json.dumps(topo_dict, ensure_ascii=False, separators=(",", ":"))
+        gz = gzip.compress(s.encode(), 9, mtime=0)
+        fname = f"{muni}.topojson.gz"
+        with open(os.path.join(OUT, fname), "wb") as f:
+            f.write(gz)
+        pref_name, city_name = muni_names[muni]
+        index[muni] = {"prefecture": pref_name, "municipality": city_name,
+                       "shapes": len(feats), "file": fname, "bytes_gz": len(gz),
+                       "bytes_raw": len(s.encode()), "sha256": hashlib.sha256(gz).hexdigest(),
+                       "simplify_eps_m": eps_m, "prequantize": pq, "invalid_remaining": len(bad)}
+    print(pref, "kept", stats["kept"], "invalid@25 so far", invalid_at_25, flush=True)
+
+files = sorted(((v["bytes_gz"], k, v["municipality"], v["shapes"]) for k, v in index.items()), reverse=True)
+manifest = {
+    "dataset": "さきどり 全国町丁・字等境界データセット",
+    "version": VERSION,
+    "source": "総務省 令和2年国勢調査 小地域(町丁・字等)境界データ(政府統計の総合窓口 e-Stat、dlserveyId=A002005212020、都道府県単位Shapefile)をさきどりで加工",
+    "source_url_pattern": "https://www.e-stat.go.jp/gis/statmap-search/data?dlserveyId=A002005212020&code=<都道府県2桁>&coordSys=1&format=shape&downloadType=5&datum=2011",
+    "attribution": "総務省 令和2年国勢調査 小地域(町丁・字等)境界データ(政府統計の総合窓口 e-Stat)をさきどりで加工",
+    "license": "e-Stat利用規約(https://www.e-stat.go.jp/terms-of-use)および統計GIS利用規約(https://www.e-stat.go.jp/gis-terms)に従う。出典・加工表示必須。",
+    "reference_only": "CODH Geoshape 国勢調査町丁・字等別境界データセット doi:10.20676/00000450 は参考資料。本データセットの入力ではない。",
+    "acquired": "2026-12-27",
+    "boundary_basis": "2020年国勢調査の調査区境界。住居表示の実際の町丁・字境界・名称と一致しない場合がある。町名表示は参考であり、実際の住所・安全を保証しない。",
+    "format": "市区町村単位TopoJSON (objects.towns)、アーク単位Douglas-Peucker簡略化(原則約25m、量子化整数グリッドと緯度経度デコード後の両方でinvalid geometryが出る市区町村は段階的に弱める。市区町村ごとの値はindex.simplify_eps_m/prequantize)、gzip圧縮",
+    "properties": {"code": "町丁・字等コード(KEY_CODE、文字列のまま保持。9桁=市区町村5桁+4桁、11桁=市区町村5桁+6桁、2桁等の非標準コードも原データどおり保持)",
+                   "name": "町丁・字等名(S_NAME。空名は原データどおり空)",
+                   "unknown": "trueの形状は町名判定不能(UNKNOWN)。形状は削除せず保持する",
+                   "unknown_reason": "empty_name / nonstandard_code_length / code_prefix_mismatch"},
+    "filename": "<市区町村コード5桁>.topojson.gz",
+    "shapes_raw_total": stats["raw"], "shapes_kept_total": stats["kept"],
+    "excluded": {"water_8154": stats["excluded_water_8154"]},
+    "hcode_distribution": {k[6:]: v for k, v in stats.items() if k.startswith("hcode_")},
+    "source_invalid_fixed": stats["source_invalid_fixed"],
+    "invalid_at_25m_total": invalid_at_25,
+    "invalid_unrepaired_total": stats["invalid_unrepaired"],
+    "validity_check": "全形状を量子化整数グリッドと緯度経度デコード後の両方でShapely is_valid検査。両方validになる簡略化/量子化条件を市区町村ごとに採用",
+    "simplify_eps_m_distribution": dict(eps_used),
+    "repaired_municipalities": repaired_munis,
+    "unknown_flagged_total": stats["unknown_flagged"],
+    "unknown_list_file": "unknown.json",
+    "municipality_files": len(index),
+    "total_bytes_gz": sum(f[0] for f in files),
+    "largest_file": {"bytes_gz": files[0][0], "code": files[0][1], "municipality": files[0][2], "shapes": files[0][3]},
+    "hamamatsu_ward_reorganization": {
+        "note": "浜松市は2024年1月1日に7区から3区へ再編。本データは2020年国勢調査時点の旧7区(22131〜22137)で収録。現行N03等の新区コード(22138中央区・22139浜名区・22140天竜区)で絞る場合は下表で旧区ファイル群を読むこと。旧北区は中央区と浜名区に分割されるため単純なコード置換は不可で、形状単位の照合が必要。",
+        "old_to_new": {
+            "22131": {"old": "中区", "new": ["22138 中央区"]},
+            "22132": {"old": "東区", "new": ["22138 中央区"]},
+            "22133": {"old": "西区", "new": ["22138 中央区"]},
+            "22134": {"old": "南区", "new": ["22138 中央区"]},
+            "22135": {"old": "北区", "new": ["22138 中央区", "22139 浜名区"], "split": True},
+            "22136": {"old": "浜北区", "new": ["22139 浜名区"]},
+            "22137": {"old": "天竜区", "new": ["22140 天竜区"]},
+        },
+        "source": "https://www.city.hamamatsu.shizuoka.jp/kikaku/kuseido/index.html",
+    },
+    "geoshape_public_count_note": "Geoshape公称220,814件との差は、水面調査区のみの町丁・字等の扱い等の定義差を含む可能性があり、水面除外だけが原因とは確定しない。",
+    "source_zips": source_zips,
+    "index": index,
+}
+with open(os.path.join(OUT, "manifest.json"), "w") as f:
+    json.dump(manifest, f, ensure_ascii=False, indent=1)
+with open(os.path.join(OUT, "unknown.json"), "w") as f:
+    json.dump({"version": VERSION, "count": len(unknown_list), "items": unknown_list}, f, ensure_ascii=False, indent=1)
+print(json.dumps({k: v for k, v in manifest.items() if k not in ("index", "source_zips", "repaired_municipalities")}, ensure_ascii=False, indent=1))
+print("repaired munis:", len(repaired_munis))

```

### research/town-boundaries/work/download.py

```text
diff --git a/research/town-boundaries/work/download.py b/research/town-boundaries/work/download.py
new file mode 100644
index 000000000..b3881ee30
--- /dev/null
+++ b/research/town-boundaries/work/download.py
@@ -0,0 +1,23 @@
+import urllib.request, time, os, hashlib, json
+out="raw"; os.makedirs(out, exist_ok=True)
+log={}
+for i in range(1,48):
+    code=f"{i:02d}"; path=f"{out}/r2ka{code}.zip"
+    if os.path.exists(path) and os.path.getsize(path)>10000:
+        print(code,"cached",os.path.getsize(path)); continue
+    url=f"https://www.e-stat.go.jp/gis/statmap-search/data?dlserveyId=A002005212020&code={code}&coordSys=1&format=shape&downloadType=5&datum=2011"
+    for attempt in range(3):
+        try:
+            req=urllib.request.Request(url, headers={"User-Agent":"Sakidori town-boundary dataset build (one-time, contact via emergencyalert.news)"})
+            with urllib.request.urlopen(req, timeout=120) as r:
+                data=r.read()
+            if len(data)<10000 or data[:2]!=b'PK':
+                raise ValueError(f"bad response {len(data)} {data[:50]}")
+            open(path,'wb').write(data)
+            print(code,"ok",len(data),hashlib.sha256(data).hexdigest()[:12]); break
+        except Exception as e:
+            print(code,"attempt",attempt,"fail",e); time.sleep(5)
+    else:
+        log[code]="FAILED"
+    time.sleep(1.5)
+print("failures:",log)

```

### research/town-boundaries/work/verify.py

```text
diff --git a/research/town-boundaries/work/verify.py b/research/town-boundaries/work/verify.py
new file mode 100644
index 000000000..f17603be5
--- /dev/null
+++ b/research/town-boundaries/work/verify.py
@@ -0,0 +1,76 @@
+#!/usr/bin/env python3
+"""Verify built dataset: all files parse, shape counts, Shiohama point-in-polygon."""
+import gzip, json, os, glob, sys
+
+VERSION = "v2020-2026-12-27"
+OUT = os.path.join("..", VERSION)
+manifest = json.load(open(os.path.join(OUT, "manifest.json")))
+files = sorted(glob.glob(os.path.join(OUT, "*.topojson.gz")))
+print("files", len(files), "manifest files", manifest["municipality_files"])
+total_shapes = 0; largest = (0, None); errors = []
+for path in files:
+    try:
+        data = json.loads(gzip.decompress(open(path, "rb").read()))
+        geoms = data["objects"]["towns"]["geometries"]
+        total_shapes += len(geoms)
+        for g in geoms:
+            assert "code" in g["properties"] and "name" in g["properties"]
+        size = os.path.getsize(path)
+        if size > largest[0]: largest = (size, os.path.basename(path))
+    except Exception as e:
+        errors.append((path, str(e)))
+print("total shapes in files", total_shapes, "manifest kept", manifest["shapes_kept_total"])
+print("largest", largest, "errors", errors[:5])
+
+# Decode Koto (13108) and test Shiohama 1/2 point-in-polygon
+from shapely.geometry import shape, Point
+
+def topo_to_features(data):
+    # minimal TopoJSON decode (delta arcs + transform)
+    arcs = data["arcs"]; tr = data.get("transform")
+    def decode_arc(i):
+        rev = i < 0; arc = arcs[~i if rev else i]
+        x = y = 0; pts = []
+        for dx, dy in arc:
+            x += dx; y += dy
+            if tr:
+                pts.append((x * tr["scale"][0] + tr["translate"][0],
+                            y * tr["scale"][1] + tr["translate"][1]))
+            else:
+                pts.append((x, y))
+        return pts[::-1] if rev else pts
+    def ring(indexes):
+        pts = []
+        for i in indexes:
+            seg = decode_arc(i)
+            pts.extend(seg[1:] if pts else seg)
+        return pts
+    def polygon(rings):
+        return {"type": "Polygon", "coordinates": [ring(r) for r in rings]}
+    feats = []
+    for g in data["objects"]["towns"]["geometries"]:
+        if g["type"] == "Polygon":
+            geom = polygon(g["arcs"])
+        elif g["type"] == "MultiPolygon":
+            geom = {"type": "MultiPolygon", "coordinates": [[ring(r) for r in poly] for poly in g["arcs"]]}
+        else:
+            continue
+        feats.append((g["properties"], shape(geom)))
+    return feats
+
+koto = json.loads(gzip.decompress(open(os.path.join(OUT, "13108.topojson.gz"), "rb").read()))
+feats = topo_to_features(koto)
+shiohama = [(p, g) for p, g in feats if "塩浜" in p["name"]]
+print("Koto shapes", len(feats), "Shiohama:", [(p, round(g.area, 8), g.is_valid) for p, g in shiohama])
+for p, g in shiohama:
+    c = g.representative_point()
+    hits = [q["name"] for q, h in feats if h.contains(c)]
+    print(p["name"], "centroid", (round(c.x, 5), round(c.y, 5)), "-> contains hits:", hits)
+# boundary midpoint between the two: point on shared border should hit both or neither -> 付近 fallback
+if len(shiohama) == 2:
+    inter = shiohama[0][1].boundary.intersection(shiohama[1][1].boundary)
+    if not inter.is_empty:
+        pt = inter.representative_point()
+        hits = [q["name"] for q, h in feats if h.buffer(0.0001).contains(pt)]
+        print("shared border point", (round(pt.x, 5), round(pt.y, 5)), "nearby towns:", hits)
+print("VERIFY DONE")

```

### research/town-boundaries/work/verify_v2.py

```text
diff --git a/research/town-boundaries/work/verify_v2.py b/research/town-boundaries/work/verify_v2.py
new file mode 100644
index 000000000..ea6d58ebf
--- /dev/null
+++ b/research/town-boundaries/work/verify_v2.py
@@ -0,0 +1,85 @@
+#!/usr/bin/env python3
+"""Verify v2 dataset: hashes, counts, all-shape validity, empty/unknown, Shiohama."""
+import gzip, json, hashlib, os, collections, sys
+from shapely.geometry import shape, Point
+
+VERSION = sys.argv[1] if len(sys.argv) > 1 else "v2020-2026-12-27.2"
+DIR = os.path.join("..", VERSION)
+manifest = json.load(open(os.path.join(DIR, "manifest.json")))
+
+def decode(topo):
+    arcs = []
+    sx, sy = topo["transform"]["scale"]; tx, ty = topo["transform"]["translate"]
+    for arc in topo["arcs"]:
+        x = y = 0; pts = []
+        for dx, dy in arc:
+            x += dx; y += dy; pts.append((x * sx + tx, y * sy + ty))
+        arcs.append(pts)
+    def ring(idxs):
+        pts = []
+        for i in idxs:
+            a = arcs[i] if i >= 0 else list(reversed(arcs[~i]))
+            pts.extend(a[1:] if pts else a)
+        return pts
+    out = []
+    for g in topo["objects"]["towns"]["geometries"]:
+        if g["type"] == "Polygon":
+            coords = [ring(r) for r in g["arcs"]]
+        elif g["type"] == "MultiPolygon":
+            coords = [[ring(r) for r in p] for p in g["arcs"]]
+        else:
+            coords = None
+        out.append((g.get("properties") or {}, {"type": g["type"], "coordinates": coords} if coords else None))
+    return out
+
+total = invalid = empty_name = unknown = 0
+code_lens = collections.Counter()
+errors = []
+for code, info in manifest["index"].items():
+    path = os.path.join(DIR, info["file"])
+    raw = open(path, "rb").read()
+    if hashlib.sha256(raw).hexdigest() != info["sha256"]:
+        errors.append(f"sha mismatch {code}")
+    if len(raw) != info["bytes_gz"]:
+        errors.append(f"size mismatch {code}")
+    topo = json.loads(gzip.decompress(raw))
+    geoms = decode(topo)
+    if len(geoms) != info["shapes"]:
+        errors.append(f"count mismatch {code}")
+    for props, geom in geoms:
+        total += 1
+        code_lens[len(str(props.get("code", "")))] += 1
+        if not (props.get("name") or "").strip():
+            empty_name += 1
+        if props.get("unknown"):
+            unknown += 1
+        if geom is None or not shape(geom).is_valid or shape(geom).is_empty:
+            invalid += 1
+            if len(errors) < 20:
+                errors.append(f"invalid {code} {props}")
+
+# Shiohama check
+topo = json.loads(gzip.decompress(open(os.path.join(DIR, "13108.topojson.gz"), "rb").read()))
+shio = {}
+for props, geom in decode(topo):
+    if props.get("name") in ("塩浜一丁目", "塩浜二丁目"):
+        shio[props["name"]] = shape(geom)
+assert len(shio) == 2, shio.keys()
+for name, g in shio.items():
+    assert g.is_valid
+    pt = g.representative_point()
+    hits = [n for n, gg in shio.items() if gg.covers(pt)]
+    assert hits == [name], (name, hits)
+
+print(json.dumps({
+    "version": VERSION, "files": len(manifest["index"]), "total_shapes": total,
+    "invalid": invalid, "empty_name": empty_name, "unknown_flagged": unknown,
+    "code_lens": dict(code_lens), "errors": errors[:20],
+    "manifest_kept": manifest["shapes_kept_total"],
+    "total_bytes_gz": manifest["total_bytes_gz"],
+    "largest_file": manifest["largest_file"],
+    "shiohama": "PASS",
+}, ensure_ascii=False, indent=1))
+assert total == manifest["shapes_kept_total"]
+assert not errors
+print("VERIFY PASS")

```

### research/town-boundaries/work/verify_v3.py

```text
diff --git a/research/town-boundaries/work/verify_v3.py b/research/town-boundaries/work/verify_v3.py
new file mode 100644
index 000000000..d8156b4fc
--- /dev/null
+++ b/research/town-boundaries/work/verify_v3.py
@@ -0,0 +1,91 @@
+#!/usr/bin/env python3
+"""Verify v3 dataset: hashes, counts, all-shape validity on integer grid AND lon/lat, empty/unknown, Shiohama."""
+import gzip, json, hashlib, os, collections, sys
+from shapely.geometry import shape, Point
+
+VERSION = sys.argv[1] if len(sys.argv) > 1 else "v2020-2026-12-27.3"
+DIR = os.path.join("..", VERSION)
+manifest = json.load(open(os.path.join(DIR, "manifest.json")))
+
+def decode(topo, integer_grid=False):
+    arcs = []
+    sx, sy = topo["transform"]["scale"]; tx, ty = topo["transform"]["translate"]
+    for arc in topo["arcs"]:
+        x = y = 0; pts = []
+        for dx, dy in arc:
+            x += dx; y += dy
+            pts.append((x, y) if integer_grid else (x * sx + tx, y * sy + ty))
+        arcs.append(pts)
+    def ring(idxs):
+        pts = []
+        for i in idxs:
+            a = arcs[i] if i >= 0 else list(reversed(arcs[~i]))
+            pts.extend(a[1:] if pts else a)
+        return pts
+    out = []
+    for g in topo["objects"]["towns"]["geometries"]:
+        if g["type"] == "Polygon":
+            coords = [ring(r) for r in g["arcs"]]
+        elif g["type"] == "MultiPolygon":
+            coords = [[ring(r) for r in p] for p in g["arcs"]]
+        else:
+            coords = None
+        out.append((g.get("properties") or {}, {"type": g["type"], "coordinates": coords} if coords else None))
+    return out
+
+total = invalid = invalid_grid = invalid_lonlat = empty_name = unknown = 0
+code_lens = collections.Counter()
+errors = []
+for code, info in manifest["index"].items():
+    path = os.path.join(DIR, info["file"])
+    raw = open(path, "rb").read()
+    if hashlib.sha256(raw).hexdigest() != info["sha256"]:
+        errors.append(f"sha mismatch {code}")
+    if len(raw) != info["bytes_gz"]:
+        errors.append(f"size mismatch {code}")
+    topo = json.loads(gzip.decompress(raw))
+    geoms = decode(topo)
+    geoms_grid = decode(topo, integer_grid=True)
+    if len(geoms) != info["shapes"]:
+        errors.append(f"count mismatch {code}")
+    for (props, geom), (_, geom_grid) in zip(geoms, geoms_grid):
+        total += 1
+        code_lens[len(str(props.get("code", "")))] += 1
+        if not (props.get("name") or "").strip():
+            empty_name += 1
+        if props.get("unknown"):
+            unknown += 1
+        bad_lonlat = geom is None or not shape(geom).is_valid or shape(geom).is_empty
+        bad_grid = geom_grid is None or not shape(geom_grid).is_valid or shape(geom_grid).is_empty
+        invalid_lonlat += bad_lonlat
+        invalid_grid += bad_grid
+        if bad_lonlat or bad_grid:
+            invalid += 1
+            if len(errors) < 20:
+                errors.append(f"invalid grid={bad_grid} lonlat={bad_lonlat} {code} {props}")
+
+# Shiohama check
+topo = json.loads(gzip.decompress(open(os.path.join(DIR, "13108.topojson.gz"), "rb").read()))
+shio = {}
+for props, geom in decode(topo):
+    if props.get("name") in ("塩浜一丁目", "塩浜二丁目"):
+        shio[props["name"]] = shape(geom)
+assert len(shio) == 2, shio.keys()
+for name, g in shio.items():
+    assert g.is_valid
+    pt = g.representative_point()
+    hits = [n for n, gg in shio.items() if gg.covers(pt)]
+    assert hits == [name], (name, hits)
+
+print(json.dumps({
+    "version": VERSION, "files": len(manifest["index"]), "total_shapes": total,
+    "invalid": invalid, "invalid_integer_grid": invalid_grid, "invalid_lonlat": invalid_lonlat, "empty_name": empty_name, "unknown_flagged": unknown,
+    "code_lens": dict(code_lens), "errors": errors[:20],
+    "manifest_kept": manifest["shapes_kept_total"],
+    "total_bytes_gz": manifest["total_bytes_gz"],
+    "largest_file": manifest["largest_file"],
+    "shiohama": "PASS",
+}, ensure_ascii=False, indent=1))
+assert total == manifest["shapes_kept_total"]
+assert not errors
+print("VERIFY PASS")

```

