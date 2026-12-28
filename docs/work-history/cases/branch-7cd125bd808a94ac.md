# feat/adaptive-home-512

**目的：** 未確認

**実装状態：** mainとの差分を収録。差分ゼロも記録

**検証の扱い：** 未確認

**PR状態：** ブランチ差分（PR関連あり）

**main統合：** 未確認

**本番反映：** 未確認

**残課題：** 未確認

**次の作業：** 関連PR・mainとの同等実装を照合。ブランチの存在だけで未完成扱いしない

関連PR：[#513](https://github.com/miyazaki1016/emergencyalert/pull/513)

根拠取得日時 (UTC)：2026-12-28T08:04:51.620180+00:00


## 実際の変更処理（コードから抽出）

差分・ソースを参照

- [.github/workflows/ci.yml](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/.github/workflows/ci.yml)：同一HEADのPR案件に原文収録
- [app/components/LiveJapanForecastMap.tsx](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/app/components/LiveJapanForecastMap.tsx)：同一HEADのPR案件に原文収録
- [app/components/NationalHeavyRainForecast.tsx](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/app/components/NationalHeavyRainForecast.tsx)：同一HEADのPR案件に原文収録
- [app/components/live-japan-forecast-map.module.css](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/app/components/live-japan-forecast-map.module.css)：同一HEADのPR案件に原文収録
- [app/components/national-heavy-rain-forecast.module.css](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/app/components/national-heavy-rain-forecast.module.css)：同一HEADのPR案件に原文収録
- [app/dev/adaptive-home/AdaptiveHome.tsx](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/app/dev/adaptive-home/AdaptiveHome.tsx)：同一HEADのPR案件に原文収録
- [app/dev/adaptive-home/adaptive-home.module.css](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/app/dev/adaptive-home/adaptive-home.module.css)：同一HEADのPR案件に原文収録
- [app/dev/adaptive-home/data/[kind]/route.ts](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/app/dev/adaptive-home/data/%5Bkind%5D/route.ts)：同一HEADのPR案件に原文収録
- [app/dev/adaptive-home/page.tsx](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/app/dev/adaptive-home/page.tsx)：同一HEADのPR案件に原文収録
- [docs/DEVELOPMENT_LEDGER.md](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/docs/DEVELOPMENT_LEDGER.md)：同一HEADのPR案件に原文収録
- [docs/sql/home-place-registration-518.sql](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/docs/sql/home-place-registration-518.sql)：同一HEADのPR案件に原文収録
- [lib/geography/townBoundaryGeometry.ts](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/lib/geography/townBoundaryGeometry.ts)：同一HEADのPR案件に原文収録
- [lib/geography/townBoundaryLookup.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/lib/geography/townBoundaryLookup.test.ts)：同一HEADのPR案件に原文収録
- [lib/geography/townBoundaryLookup.ts](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/lib/geography/townBoundaryLookup.ts)：同一HEADのPR案件に原文収録
- [lib/weather/home/adaptiveHome.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/lib/weather/home/adaptiveHome.test.ts)：同一HEADのPR案件に原文収録
- [lib/weather/home/adaptiveHome.ts](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/lib/weather/home/adaptiveHome.ts)：同一HEADのPR案件に原文収録
- [lib/weather/home/homeEmergencySnapshot.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/lib/weather/home/homeEmergencySnapshot.test.ts)：同一HEADのPR案件に原文収録
- [lib/weather/home/homeEmergencySnapshot.ts](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/lib/weather/home/homeEmergencySnapshot.ts)：同一HEADのPR案件に原文収録
- [lib/weather/home/homeRainSummary.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/lib/weather/home/homeRainSummary.test.ts)：同一HEADのPR案件に原文収録
- [lib/weather/home/homeRainSummary.ts](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/lib/weather/home/homeRainSummary.ts)：同一HEADのPR案件に原文収録
- [lib/weather/home/homeRegistration.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/lib/weather/home/homeRegistration.test.ts)：同一HEADのPR案件に原文収録
- [lib/weather/home/homeRegistration.ts](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/lib/weather/home/homeRegistration.ts)：同一HEADのPR案件に原文収録
- [lib/weather/home/homeTown.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/lib/weather/home/homeTown.test.ts)：同一HEADのPR案件に原文収録
- [lib/weather/home/homeTown.ts](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/lib/weather/home/homeTown.ts)：同一HEADのPR案件に原文収録
- [package.json](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/package.json)：同一HEADのPR案件に原文収録
- [public/home-places/tokyo-blocks-abr2020.json.gz.b64](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/public/home-places/tokyo-blocks-abr2020.json.gz.b64)：同一HEADのPR案件に原文収録
- [scripts/build-home-town-index.py](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/scripts/build-home-town-index.py)：同一HEADのPR案件に原文収録
- [scripts/prepare-home-town-preview.mjs](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/scripts/prepare-home-town-preview.mjs)：同一HEADのPR案件に原文収録
- [tests/home-place-registration-concurrency.py](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/tests/home-place-registration-concurrency.py)：同一HEADのPR案件に原文収録
- [tests/sql/home-place-registration-assert.sql](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/tests/sql/home-place-registration-assert.sql)：同一HEADのPR案件に原文収録
- [tests/sql/home-place-registration-setup.sql](https://github.com/miyazaki1016/emergencyalert/blob/e56cf48da98c63bf209b4213ad4bd5c429cf1131/tests/sql/home-place-registration-setup.sql)：同一HEADのPR案件に原文収録

## 検証実行の事実

| ワークフロー | 結果 | 対象SHA |
| --- | --- | --- |
| 実行証拠未取得 | 未確認 | — |

## 当時の説明・結論（原文。作者の主張と実測を区別）

```text

```

## ソース・テスト・資料の抜粋（実行はしない）

