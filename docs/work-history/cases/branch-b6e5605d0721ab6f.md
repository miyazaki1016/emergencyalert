# verify/lrpm-storage-audit-220

**目的：** 未確認

**実装状態：** mainとの差分を収録。差分ゼロも記録

**検証の扱い：** 未確認

**PR状態：** PR未関連のブランチ差分

**main統合：** 未確認

**本番反映：** 未確認

**残課題：** 未確認

**次の作業：** 関連PR・mainとの同等実装を照合。ブランチの存在だけで未完成扱いしない

根拠取得日時 (UTC)：2026-12-09T03:41:22.671569+00:00


## 実際の変更処理（コードから抽出）

差分・ソースを参照

- [.github/workflows/jma-light-rain-proof.yml](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/.github/workflows/jma-light-rain-proof.yml)：全文
- [.github/workflows/light-rain-bluesky-issue-219.yml](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/.github/workflows/light-rain-bluesky-issue-219.yml)：全文
- [.github/workflows/light-rain-nationwide-n03-acquisition.yml](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/.github/workflows/light-rain-nationwide-n03-acquisition.yml)：全文
- [.github/workflows/light-rain-official-n03-proof.yml](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/.github/workflows/light-rain-official-n03-proof.yml)：全文
- [.github/workflows/lrpm-isolated-audit-220.yml](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/.github/workflows/lrpm-isolated-audit-220.yml)：全文
- [lib/weather/rain/lightRainAdministrativeAreas.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainAdministrativeAreas.ts)：全文
- [lib/weather/rain/lightRainBlueskyDelivery.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainBlueskyDelivery.test.ts)：全文
- [lib/weather/rain/lightRainBlueskyDelivery.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainBlueskyDelivery.ts)：全文
- [lib/weather/rain/lightRainMunicipalities.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainMunicipalities.test.ts)：全文
- [lib/weather/rain/lightRainMunicipalities.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainMunicipalities.ts)：全文
- [lib/weather/rain/lightRainN03LocalProof.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainN03LocalProof.test.ts)：全文
- [lib/weather/rain/lightRainN03LocalProof.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainN03LocalProof.ts)：全文
- [lib/weather/rain/lightRainNationwideN03.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainNationwideN03.test.ts)：全文
- [lib/weather/rain/lightRainNationwideN03.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainNationwideN03.ts)：全文
- [lib/weather/rain/lightRainOfficialN03.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainOfficialN03.test.ts)：全文
- [lib/weather/rain/lightRainOfficialN03.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainOfficialN03.ts)：全文
- [lib/weather/rain/lightRainPixelMaskLoader.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainPixelMaskLoader.test.ts)：全文
- [lib/weather/rain/lightRainPixelMaskLoader.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainPixelMaskLoader.ts)：全文
- [lib/weather/rain/lightRainPixelMasks.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainPixelMasks.test.ts)：全文
- [lib/weather/rain/lightRainPixelMasks.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainPixelMasks.ts)：全文
- [lib/weather/rain/lightRainProof.live.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainProof.live.test.ts)：全文
- [lib/weather/rain/lightRainProof.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainProof.test.ts)：全文
- [lib/weather/rain/lightRainProof.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/lightRainProof.ts)：全文
- [lib/weather/rain/nationalForecastBluesky.test.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/nationalForecastBluesky.test.ts)：全文
- [lib/weather/rain/nationalForecastBluesky.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/lib/weather/rain/nationalForecastBluesky.ts)：全文
- [scripts/light-rain-bluesky-dry-run.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/scripts/light-rain-bluesky-dry-run.ts)：全文
- [scripts/light-rain-jma-n03-live-proof.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/scripts/light-rain-jma-n03-live-proof.ts)：全文
- [scripts/light-rain-mask-prepare.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/scripts/light-rain-mask-prepare.ts)：全文
- [scripts/light-rain-nationwide-live.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/scripts/light-rain-nationwide-live.ts)：全文
- [scripts/light-rain-nationwide-n03-audit.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/scripts/light-rain-nationwide-n03-audit.ts)：全文
- [scripts/light-rain-official-n03-proof.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/scripts/light-rain-official-n03-proof.ts)：全文
- [scripts/light-rain-pixel-mask-benchmark.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/scripts/light-rain-pixel-mask-benchmark.ts)：全文
- [scripts/light-rain-pixel-mask-generate.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/scripts/light-rain-pixel-mask-generate.ts)：全文
- [scripts/light-rain-pixel-mask-parity.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/scripts/light-rain-pixel-mask-parity.ts)：全文
- [scripts/light-rain-prepare-official-n03.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/scripts/light-rain-prepare-official-n03.ts)：全文
- [scripts/light-rain-z10-refine.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/scripts/light-rain-z10-refine.ts)：全文
- [scripts/national-light-rain-jma-proof.ts](https://github.com/miyazaki1016/emergencyalert/blob/a48ab8133da993d55c2eef8e8adfac76191af1c8/scripts/national-light-rain-jma-proof.ts)：全文

## 検証実行の事実

| ワークフロー | 結果 | 対象SHA |
| --- | --- | --- |
| 実行証拠未取得 | 未確認 | — |

## 当時の説明・結論（原文。作者の主張と実測を区別）

```text

```

## ソース・テスト・資料の抜粋（実行はしない）

### .github/workflows/jma-light-rain-proof.yml

```text
diff --git a/.github/workflows/jma-light-rain-proof.yml b/.github/workflows/jma-light-rain-proof.yml
new file mode 100644
index 000000000..a01cc80c0
--- /dev/null
+++ b/.github/workflows/jma-light-rain-proof.yml
@@ -0,0 +1,22 @@
+name: JMA 1mm rain read-only proof (manual)
+
+on:
+  workflow_dispatch:
+
+permissions:
+  contents: read
+
+jobs:
+  live-jma-proof:
+    runs-on: ubuntu-latest
+    timeout-minutes: 8
+    steps:
+      - uses: actions/checkout@v4
+      - uses: actions/setup-node@v4
+        with:
+          node-version: '22'
+      - run: npm ci
+      - name: Scan six real JMA frames (read only; no publish)
+        env:
+          RUN_JMA_LIGHT_RAIN_LIVE: '1'
+        run: npm test -- lib/weather/rain/lightRainProof.live.test.ts

```

### .github/workflows/light-rain-bluesky-issue-219.yml

```text
diff --git a/.github/workflows/light-rain-bluesky-issue-219.yml b/.github/workflows/light-rain-bluesky-issue-219.yml
new file mode 100644
index 000000000..1d8b13bd2
--- /dev/null
+++ b/.github/workflows/light-rain-bluesky-issue-219.yml
@@ -0,0 +1,124 @@
+name: Issue 219 one-time Bluesky forecast
+
+on:
+  push:
+    branches: [feat/national-rain-1mm-dry-run-216]
+
+permissions:
+  actions: read
+  contents: read
+  pull-requests: read
+
+concurrency:
+  group: issue-219-one-time-bluesky
+  cancel-in-progress: false
+
+jobs:
+  publish:
+    if: >-
+      github.repository == 'miyazaki1016/emergencyalert' &&
+      github.event.head_commit.message == 'Authorize the one-time Bluesky forecast for Issue #219'
+    runs-on: ubuntu-latest
+    timeout-minutes: 45
+    steps:
+      - uses: actions/checkout@v4
+        with:
+          ref: ${{ github.sha }}
+          persist-credentials: false
+      - uses: actions/setup-node@v4
+        with:
+          node-version: 22
+      - name: Require successful checks on the exact Draft PR HEAD
+        id: checks
+        env:
+          GH_TOKEN: ${{ github.token }}
+        run: |
+          set -euo pipefail
+          repo="repos/$GITHUB_REPOSITORY"
+          for attempt in $(seq 1 108); do
+            test "$(gh api "$repo/pulls/217" --jq '.head.sha')" = "$GITHUB_SHA"
+            runs=$(gh api --method GET "$repo/actions/runs" \
+              -f event=pull_request -f head_sha="$GITHUB_SHA" -f per_page=50)
+            all_passed=true
+            for workflow in ci.yml development-preflight.yml light-rain-official-n03-proof.yml light-rain-nationwide-n03-acquisition.yml; do
+              result=$(jq -r --arg path ".github/workflows/$workflow" \
+                '[.workflow_runs[] | select(.path == $path)][0] | select(. != null) | [.id, .status, .conclusion] | @tsv' <<< "$runs")
+              if [[ "$result" == *$'\tcompleted\t'* && "$result" != *$'\tcompleted\tsuccess' ]]; then
+                echo "$workflow failed for $GITHUB_SHA: $result" >&2
+                exit 1
+              fi
+              if [[ "$result" != *$'\tcompleted\tsuccess' ]]; then
+                all_passed=false
+              fi
+              if [[ "$workflow" == light-rain-nationwide-n03-acquisition.yml ]]; then
+                proof_run_id="${result%%$'\t'*}"
+              fi
+            done
+            if [[ "$all_passed" == true ]]; then
+              echo "proof_run_id=$proof_run_id" >> "$GITHUB_OUTPUT"
+              exit 0
+            fi
+            sleep 20
+          done
+          echo 'Required checks did not finish in time.' >&2
+          exit 1
+      - uses: actions/download-artifact@v4
+        with:
+          github-token: ${{ github.token }}
+          run-id: ${{ steps.checks.outputs.proof_run_id }}
+          pattern: n03-*
+          merge-multiple: true
+          path: /tmp/n03-local
+      - uses: actions/download-artifact@v4
+        with:
+          github-token: ${{ github.token }}
+          run-id: ${{ steps.checks.outputs.proof_run_id }}
+          name: nationwide-rain-z10
+          path: /tmp/issue-219-proof
+      - name: Require two successful real cycles on the five-minute grid
+        run: |
+          node --input-type=module - <<'JS'
+          import { readFileSync } from 'node:fs';
+          const frames = readFileSync('/tmp/issue-219-proof/nationwide-rain-watch.jsonl', 'utf8').trim().split('\n').map(JSON.parse);
+          const date = t => Date.UTC(+t.slice(0, 4), +t.slice(4, 6) - 1, +t.slice(6, 8), +t.slice(8, 10), +t.slice(10, 12));
+          if (frames.length !== 2 || frames.some((f, i) => f.prefectures !== 47 ||
+            f.mode !== 'READ_ONLY_Z10_REAL_JMA_N03' || f.frames.length !== 6 ||
+            (i > 0 && (date(f.basetime) <= date(frames[i - 1].basetime) ||
+              (date(f.basetime) - date(frames[i - 1].basetime)) % 300000 !== 0)))) {
+            throw new Error('Two-cycle national JMA proof is incomplete');
+          }
+          JS
+      - run: npm install
+      - name: Verify N03 and regenerate a fresh candidate
+        timeout-minutes: 14
+        env:
+          JMA_WATCH_SUCCESS_COUNT: "1"
+        run: |
+          npx tsx scripts/light-rain-nationwide-n03-audit.ts /tmp/n03-local --require-wards
+          npx tsx scripts/light-rain-z10-refine.ts /tmp/n03-local --watch > nationwide-rain-z10.json
+          npx tsx scripts/light-rain-bluesky-dry-run.ts nationwide-rain-z10.json > bluesky-dry-run.json
+          jq -e '.candidate.intensity == 1 and (.digest | length == 64)' bluesky-dry-run.json
+      - name: Confirm branch has not changed
+        env:
+          GH_TOKEN: ${{ github.token }}
+        run: test "$(gh api "repos/$GITHUB_REPOSITORY/pulls/217" --jq '.head.sha')" = "$GITHUB_SHA"
+      - name: Verify destination and publish the verified candidate once
+        env:
+          BLUESKY_HANDLE: emergencyalert.bsky.social
+          BLUESKY_DID: did:plc:prwg3jthmksrdp6vtal3f7pd
+          BLUESKY_APP_PASSWORD: ${{ secrets.BLUESKY_APP_PASSWORD }}
+        run: |
+          set -euo pipefail
+          export BLUESKY_APPROVED_CANDIDATE="$(jq -er '.digest' bluesky-dry-run.json)"
+          npx tsx scripts/light-rain-bluesky-dry-run.ts nationwide-rain-z10.json --publish-issue-219-once | tee bluesky-publication.jsonl
+          jq -se 'map(select(.mode == "PUBLISHED")) | length == 1' bluesky-publication.jsonl
+          jq -r 'select(.mode == "PUBLISHED") | .url' bluesky-publication.jsonl >> "$GITHUB_STEP_SUMMARY"
+      - uses: actions/upload-artifact@v4
+        if: always()
+        with:
+          name: issue-219-publication-evidence
+          path: |
+            nationwide-rain-z10.json
+            bluesky-dry-run.json
+            bluesky-publication.jsonl
+          retention-days: 30

```

### .github/workflows/light-rain-nationwide-n03-acquisition.yml

```text
diff --git a/.github/workflows/light-rain-nationwide-n03-acquisition.yml b/.github/workflows/light-rain-nationwide-n03-acquisition.yml
new file mode 100644
index 000000000..4040d87c8
--- /dev/null
+++ b/.github/workflows/light-rain-nationwide-n03-acquisition.yml
@@ -0,0 +1,145 @@
+name: Nationwide official N03 acquisition and audit (read-only)
+on:
+  pull_request:
+    paths:
+      - ".github/workflows/light-rain-nationwide-n03-acquisition.yml"
+      - "scripts/light-rain-nationwide-live.ts"
+      - "scripts/light-rain-z10-refine.ts"
+      - "scripts/light-rain-bluesky-dry-run.ts"
+      - "lib/weather/rain/lightRainOfficialN03.ts"
+      - "lib/weather/rain/lightRainBlueskyDelivery.ts"
+      - "lib/weather/rain/nationalForecastBluesky.ts"
+  workflow_dispatch:
+    inputs:
+      refresh_n03:
+        description: Allow downloading missing official N03 prefectures
+        type: boolean
+        default: false
+permissions:
+  contents: read
+jobs:
+  prefecture:
+    runs-on: ubuntu-latest
+    timeout-minutes: 25
+    strategy:
+      fail-fast: false
+      max-parallel: 8
+      matrix:
+        code: ["01","02","03","04","05","06","07","08","09","10","11","12","13","14","15","16","17","18","19","20","21","22","23","24","25","26","27","28","29","30","31","32","33","34","35","36","37","38","39","40","41","42","43","44","45","46","47"]
+    steps:
+      - name: Select ward-aware cache for prefectures with designated cities
+        id: n03-version
+        env:
+          CODE: ${{ matrix.code }}
+        run: |
+          case "$CODE" in
+            01|04|11|12|14|15|22|23|26|27|28|33|34|40|43) echo "schema=v2" >> "$GITHUB_OUTPUT" ;;
+            *) echo "schema=v1" >> "$GITHUB_OUTPUT" ;;
+          esac
+      - name: Restore prepared official N03 dataset (versioned cache)
+        id: n03-cache
+        uses: actions/cache/restore@v4
+        with:
+          path: /tmp/n03-local/${{ matrix.code }}.areas.json
+          key: official-n03-2026-prepared-${{ steps.n03-version.outputs.schema }}-${{ matrix.code }}
+      - name: Stop forecast when prepared N03 is missing
+        if: steps.n03-cache.outputs.cache-hit != 'true' && ( !inputs.refresh_n03 && steps.n03-version.outputs.schema != 'v2' )
+        run: |
+          echo 'Prepared N03 is missing. Run the acquisition mode with refresh_n03 enabled.' >&2
+          exit 1
+      - uses: actions/checkout@v4
+        if: steps.n03-cache.outputs.cache-hit != 'true' && (inputs.refresh_n03 || steps.n03-version.outputs.schema == 'v2')
+      - uses: actions/setup-node@v4
+        if: steps.n03-cache.outputs.cache-hit != 'true' && (inputs.refresh_n03 || steps.n03-version.outputs.schema == 'v2')
+        with:
+          node-version: 22
+      - run: npm install
+        if: steps.n03-cache.outputs.cache-hit != 'true' && (inputs.refresh_n03 || steps.n03-version.outputs.schema == 'v2')
+      - name: Download official 2026 N03 only on cache miss
+        if: steps.n03-cache.outputs.cache-hit != 'true' && (inputs.refresh_n03 || steps.n03-version.outputs.schema == 'v2')
+        env:
+          CODE: ${{ matrix.code }}
+        run: |
+          set -euo pipefail
+          base="N03-20260101_${CODE}"
+          curl --fail --location --retry 3 --retry-delay 3 --connect-timeout 20 --max-time 600 "https://nlftp.mlit.go.jp/ksj/gml/data/N03/N03-2026/${base}_GML.zip" -o /tmp/n03.zip
+          mkdir -p /tmp/n03-source /tmp/n03-local
+          unzip -q /tmp/n03.zip -d /tmp/n03-source
+          test -s "/tmp/n03-source/${base}.geojson"
+          npx tsx scripts/light-rain-prepare-official-n03.ts "${CODE}" "/tmp/n03-source/${base}.geojson" /tmp/n03-local
+          test -s "/tmp/n03-local/${CODE}.areas.json"
+      - name: Verify cached or freshly prepared N03 dataset
+        env:
+          CODE: ${{ matrix.code }}
+        run: test -s "/tmp/n03-local/${CODE}.areas.json"
+      - name: Save verified N03 for future forecast runs
+        if: steps.n03-cache.outputs.cache-hit != 'true' && (inputs.refresh_n03 || steps.n03-version.outputs.schema == 'v2')
+        uses: actions/cache/save@v4
+        with:
+          path: /tmp/n03-local/${{ matrix.code }}.areas.json
+          key: ${{ steps.n03-cache.outputs.cache-primary-key }}
+      - uses: actions/upload-artifact@v4
+        with:
+          name: n03-${{ matrix.code }}
+          path: /tmp/n03-local/*.areas.json
+          retention-days: 1
+          if-no-files-found: error
+  nationwide-audit:
+    needs: prefecture
+    runs-on: ubuntu-latest
+    timeout-minutes: 45
+    steps:
+      - uses: actions/checkout@v4
+      - uses: actions/setup-node@v4
+        with:
+          node-version: 22
+      - run: npm install
+      - uses: actions/download-artifact@v4
+        with:
+          pattern: n03-*
+          merge-multiple: true
+          path: /tmp/n03-local
+      - name: Audit all 47 official N03 datasets (no production writes)
+        run: npx tsx scripts/light-rain-nationwide-n03-audit.ts /tmp/n03-local --require-wards
+      - name: Extract nationwide JMA >=1mm forecast municipalities (read-only)
+        run: npx tsx scripts/light-rain-nationwide-live.ts /tmp/n03-local > nationwide-rain-result.json
+      - uses: actions/upload-artifact@v4
+        with:
+          name: nationwide-rain-result
+          path: nationwide-rain-result.json
+          retention-days: 7
+          if-no-files-found: error
+      - name: Verify updates across two five-minute cycles and six z10 frames per cycle
+        id: z10
+        timeout-minutes: 20
+        env:
+          JMA_WATCH_SUCCESS_COUNT: "2"
+        run: |
+          set -euo pipefail
+          npx tsx scripts/light-rain-z10-refine.ts /tmp/n03-local --watch 2>&1 | tee nationwide-rain-watch.jsonl
+          tail -n 1 nationwide-rain-watch.jsonl > nationwide-rain-z10.json
+      - name: Preserve nationwide five-minute watch diagnostics even on failure
+        if: always() && steps.z10.outcome != 'skipped'
+        uses: actions/upload-artifact@v4
+        with:
+          name: nationwide-rain-watch-diagnostics
+          path: nationwide-rain-watch.jsonl
+          retention-days: 7
+          if-no-files-found: warn
+      - uses: actions/upload-artifact@v4
+        if: steps.z10.outcome == 'success'
+        with:
+          name: nationwide-rain-z10
+          path: |
+            nationwide-rain-z10.json
+            nationwide-rain-watch.jsonl
+          retention-days: 7
+          if-no-files-found: error
+      - name: Render Bluesky candidate (no authentication or publication)
+        run: npx tsx scripts/light-rain-bluesky-dry-run.ts nationwide-rain-z10.json > bluesky-dry-run.json
+      - uses: actions/upload-artifact@v4
+        with:
+          name: bluesky-dry-run
+          path: bluesky-dry-run.json
+          retention-days: 7
+          if-no-files-found: error

```

### .github/workflows/light-rain-official-n03-proof.yml

```text
diff --git a/.github/workflows/light-rain-official-n03-proof.yml b/.github/workflows/light-rain-official-n03-proof.yml
new file mode 100644
index 000000000..db907d080
--- /dev/null
+++ b/.github/workflows/light-rain-official-n03-proof.yml
@@ -0,0 +1,62 @@
+name: Official N03 light rain proof (read-only)
+
+on:
+  pull_request:
+    paths:
+      - ".github/workflows/light-rain-official-n03-proof.yml"
+      - "scripts/light-rain-official-n03-proof.ts"
+      - "scripts/light-rain-jma-n03-live-proof.ts"
+      - "lib/weather/rain/lightRainOfficialN03.ts"
+      - "lib/weather/rain/lightRainMunicipalities.ts"
+      - "lib/weather/rain/lightRainAdministrativeAreas.ts"
+      - "lib/weather/rain/lightRainNationwideN03.ts"
+      - "lib/weather/rain/lightRainNationwideN03.test.ts"
+      - "scripts/light-rain-prepare-official-n03.ts"
+      - "scripts/light-rain-nationwide-n03-audit.ts"
+  workflow_dispatch:
+
+permissions:
+  contents: read
+
+jobs:
+  official-n03:
+    runs-on: ubuntu-latest
+    timeout-minutes: 20
+    steps:
+      - uses: actions/checkout@v4
+      - uses: actions/setup-node@v4
+        with:
+          node-version: 22
+      - run: npm install
+      - name: Download official Tokyo 2026 N03 (read-only)
+        run: |
+          set -euo pipefail
+          curl --fail --location --retry 3 --connect-timeout 20 --max-time 240 "https://nlftp.mlit.go.jp/ksj/gml/data/N03/N03-2026/N03-20260101_13_GML.zip" -o /tmp/n03-tokyo.zip
+          mkdir -p /tmp/n03-tokyo
+          unzip -q /tmp/n03-tokyo.zip -d /tmp/n03-tokyo
+          test -s /tmp/n03-tokyo/N03-20260101_13.geojson
+      - name: Prepare and audit official Tokyo N03 as local PR59-compatible asset
+        run: |
+          npx tsx scripts/light-rain-prepare-official-n03.ts 13 /tmp/n03-tokyo/N03-20260101_13.geojson /tmp/n03-local
+          test -s /tmp/n03-local/13.areas.json
+      - name: Match synthetic 1mm pixel with official Ota N03 geometry
+        run: npx tsx scripts/light-rain-official-n03-proof.ts /tmp/n03-tokyo/N03-20260101_13.geojson
+      - name: Download official Hokkaido 2026 N03 (read-only)
+        run: |
+          curl --fail --location --retry 3 --connect-timeout 20 --max-time 240 "https://nlftp.mlit.go.jp/ksj/gml/data/N03/N03-2026/N03-20260101_01_GML.zip" -o /tmp/n03-hokkaido.zip
+          mkdir -p /tmp/n03-hokkaido
+          unzip -q /tmp/n03-hokkaido.zip -d /tmp/n03-hokkaido
+          test -s /tmp/n03-hokkaido/N03-20260101_01.geojson
+      - name: Prepare official Hokkaido N03 as local PR59-compatible asset
+        run: |
+          npx tsx scripts/light-rain-prepare-official-n03.ts 01 /tmp/n03-hokkaido/N03-20260101_01.geojson /tmp/n03-local
+          test -s /tmp/n03-local/01.areas.json
+      - name: Assert partial two-prefecture assets fail nationwide audit (fail closed)
+        run: |
+          if npx tsx scripts/light-rain-nationwide-n03-audit.ts /tmp/n03-local; then
+            echo "ERROR: two prefectures must never pass 47-prefecture audit" >&2
+            exit 1
+          fi
+      - name: Verify official Hokkaido ward identity independent of local rain
+        run: |
+          jq -e 'any(.[]; .code == "01106" and .prefecture == "北海道" and .municipality == "札幌市南区")' /tmp/n03-local/01.areas.json

```

### .github/workflows/lrpm-isolated-audit-220.yml

```text
diff --git a/.github/workflows/lrpm-isolated-audit-220.yml b/.github/workflows/lrpm-isolated-audit-220.yml
new file mode 100644
index 000000000..8e2ccac50
--- /dev/null
+++ b/.github/workflows/lrpm-isolated-audit-220.yml
@@ -0,0 +1,144 @@
+name: LRPM isolated Storage and nationwide audit
+on:
+  push:
+    branches: [verify/lrpm-storage-audit-220]
+    paths: [.github/workflows/lrpm-isolated-audit-220.yml]
+permissions:
+  contents: read
+  actions: read
+jobs:
+  audit:
+    runs-on: ubuntu-latest
+    timeout-minutes: 35
+    steps:
+      - uses: actions/checkout@v4
+        with:
+          ref: 4e3ef0080f5f08e568f51a07a70726cda4117f44
+          persist-credentials: false
+      - uses: actions/setup-node@v4
+        with:
+          node-version: 22
+      - uses: supabase/setup-cli@v1
+        with:
+          version: 3.1.0
+      - uses: actions/download-artifact@v4
+        with:
+          github-token: ${{ github.token }}
+          run-id: 43653446881
+          artifact-ids: 14136872031
+          merge-multiple: true
+          path: /tmp/lrpm-input
+      - uses: actions/download-artifact@v4
+        with:
+          github-token: ${{ github.token }}
+          run-id: 43602835654
+          pattern: n03-*
+          merge-multiple: true
+          path: /tmp/n03-local
+      - run: npm install --no-audit --no-fund
+      - name: Verify prepared nationwide N03
+        run: |
+          mkdir -p /tmp/lrpm-evidence
+          set -o pipefail
+          npx tsx scripts/light-rain-nationwide-n03-audit.ts /tmp/n03-local --require-wards | tee /tmp/lrpm-evidence/n03.json
+      - name: Start disposable Supabase with empty database
+        run: |
+          sandbox=$(mktemp -d)
+          echo "LRPM_SANDBOX=$sandbox" >> "$GITHUB_ENV"
+          cd "$sandbox"
+          supabase init
+          supabase start -x studio,imgproxy,inbucket,edge-runtime,logflare,vector,supavisor,realtime
+      - name: Verify private upload and signed download through the existing loader
+        env:
+          LRPM_ARCHIVE_SHA256: 5fb0823f190e9ed893ba5ee9ae47aa7b1e4a8ad9c26601e2cae8b14bc1de33d8
+        shell: bash
+        run: |
+          set -euo pipefail
+          ulimit -c 0
+          archive=/tmp/lrpm-input/lrpm-japan-20260101-v1.tar.gz
+          echo "$LRPM_ARCHIVE_SHA256  $archive" | sha256sum --check
+          tls=$(mktemp -d)
+          export LRPM_TLS="$tls"
+          openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj '/CN=localhost' -addext 'subjectAltName=DNS:localhost' -keyout "$tls/key.pem" -out "$tls/cert.pem" 2>/dev/null
+          export NODE_EXTRA_CA_CERTS="$tls/cert.pem"
+          node --input-type=module <<'JS' | tee /tmp/lrpm-evidence/storage.jsonl
+          import { createClient } from '@supabase/supabase-js';
+          import { execFileSync } from 'node:child_process';
+          import { readFileSync } from 'node:fs';
+          import { request } from 'node:http';
+          import { createServer } from 'node:https';
+          import { timingSafeEqual } from 'node:crypto';
+          const sandbox = process.env.LRPM_SANDBOX;
+          const status = JSON.parse(execFileSync('supabase', ['status', '-o', 'json'], { cwd: sandbox, encoding: 'utf8' }));
+          const upstream = new URL(status.API_URL);
+          if (upstream.origin !== 'http://127.0.0.1:54321') throw new Error('Expected disposable loopback Supabase');
+          const key = status.SERVICE_ROLE_KEY ?? status.SECRET_KEY;
+          if (!key) throw new Error('Missing local signing credential');
+          const bucket = 'national-rain-lrpm-qa';
+          const object = '20260101/v1/lrpm-japan-20260101-v1.tar.gz';
+          const local = createClient(upstream.origin, key, { auth: { persistSession: false, autoRefreshToken: false } });
+          const bytes = readFileSync('/tmp/lrpm-input/lrpm-japan-20260101-v1.tar.gz');
+          function check(result, step) {
+            if (result.error) throw new Error(step + ': ' + (result.error.statusCode ?? result.error.name));
+            return result.data;
+          }
+          check(await local.storage.createBucket(bucket, { public: false, fileSizeLimit: 10485760 }), 'create private bucket');
+          if (check(await local.storage.getBucket(bucket), 'inspect bucket').public !== false) throw new Error('Bucket should be private');
+          check(await local.storage.from(bucket).upload(object, bytes, { contentType: 'application/gzip', upsert: false }), 'upload');
+          const unsigned = await fetch(upstream.origin + '/storage/v1/object/public/' + bucket + '/' + object);
+          if (unsigned.ok) throw new Error('Unsigned read unexpectedly succeeded');
+          const signed = new URL(check(await local.storage.from(bucket).createSignedUrl(object, 180), 'sign').signedUrl);
+          if (signed.origin !== upstream.origin || !signed.pathname.startsWith('/storage/v1/object/sign/') || !signed.searchParams.has('token')) throw new Error('Unexpected signed URL');
+          const tls = process.env.LRPM_TLS;
+          const bridge = createServer({ key: readFileSync(tls + '/key.pem'), cert: readFileSync(tls + '/cert.pem') }, (req, res) => {
+            if (req.method !== 'GET' || !req.url.startsWith('/storage/v1/object/sign/')) { res.writeHead(404).end(); return; }
+            const forward = request(new URL(req.url, upstream), result => {
+              res.writeHead(result.statusCode, result.headers);
+              result.pipe(res);
+            });
+            forward.on('error', () => res.writeHead(502).end());
+            forward.end();
+          });
+          await new Promise(resolve => bridge.listen(4443, '127.0.0.1', resolve));
+          try {
+            const https = 'https://localhost:4443' + signed.pathname + signed.search;
+            const response = await fetch(https);
+            if (!response.ok) throw new Error('Signed read rejected: ' + response.status);
+            const downloaded = Buffer.from(await response.arrayBuffer());
+            if (downloaded.length !== bytes.length || !timingSafeEqual(downloaded, bytes)) throw new Error('Signed read did not return the original bytes');
+            console.log(JSON.stringify({event: 'LRPM_PRIVATE_STORAGE_VERIFIED', unsignedStatus: unsigned.status, signedStatus: response.status, bytes: bytes.length}));
+            const { spawn } = await import('node:child_process');
+            for (const url of [https, 'https://localhost:4443/cache-reuse-does-not-download']) {
+              const code = await new Promise((resolve, reject) => {
+                const child = spawn('npx', ['tsx', 'scripts/light-rain-mask-prepare.ts', '/tmp/lrpm-cache'], {
+                  stdio: 'inherit', env: { ...process.env, LRPM_ARCHIVE_URL: url }
+                });
+                child.on('error', reject);
+                child.on('close', resolve);
+              });
+              if (code !== 0) throw new Error('LRPM preparation failed');
+            }
+          } finally {
+            bridge.close();
+          }
+          JS
+      - name: Measure consecutive nationwide five-minute slots
+        timeout-minutes: 26
+        env:
+          JMA_Z10_PIXEL_MASK_DIR: /tmp/lrpm-cache/20260101-v1
+          JMA_WATCH_SUCCESS_COUNT: "4"
+          JMA_Z10_CONCURRENCY: "8"
+        run: |
+          set -o pipefail
+          npx tsx scripts/light-rain-z10-refine.ts /tmp/n03-local --watch 2>&1 | tee /tmp/lrpm-evidence/watch.jsonl
+      - uses: actions/upload-artifact@v4
+        if: always()
+        with:
+          name: lrpm-isolated-audit-evidence
+          path: /tmp/lrpm-evidence/
+          retention-days: 7
+      - name: Stop disposable Supabase
+        if: always() && env.LRPM_SANDBOX != ''
+        run: |
+          cd "$LRPM_SANDBOX"
+          supabase stop --no-backup

```

### lib/weather/rain/lightRainAdministrativeAreas.ts

```text
diff --git a/lib/weather/rain/lightRainAdministrativeAreas.ts b/lib/weather/rain/lightRainAdministrativeAreas.ts
new file mode 100644
index 000000000..c5492cec1
--- /dev/null
+++ b/lib/weather/rain/lightRainAdministrativeAreas.ts
@@ -0,0 +1,148 @@
+/** Reused from nationwide rain proof PR #59; isolated geometry matcher. */
+export type HeavyRainPolygon = { coordinates: number[][][] };
+
+export interface AdministrativeArea {
+  code: string;
+  prefecture: string;
+  municipality: string;
+  geometry: {
+    type: "Polygon" | "MultiPolygon";
+    coordinates: number[][][] | number[][][][];
+  };
+}
+
+type Position = [number, number];
+type Bounds = [west: number, south: number, east: number, north: number];
+
+function polygonBounds(polygon: number[][][]): Bounds {
+  let west = Infinity, south = Infinity, east = -Infinity, north = -Infinity;
+  for (const ring of polygon) for (const [x, y] of ring) {
+    west = Math.min(west, x); south = Math.min(south, y);
+    east = Math.max(east, x); north = Math.max(north, y);
+  }
+  return [west, south, east, north];
+}
+
+function boundsIntersect(a: Bounds, b: Bounds) {
+  return a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
+}
+
+function pointInRing([x, y]: Position, ring: number[][]) {
+  let inside = false;
+  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
+    const [xi, yi] = ring[i];
+    const [xj, yj] = ring[j];
+    const crosses = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
+    if (crosses) inside = !inside;
+  }
+  return inside;
+}
+
+function pointInPolygon(point: Position, polygon: number[][][]) {
+  if (!polygon[0] || !pointInRing(point, polygon[0])) return false;
+  return !polygon.slice(1).some((hole) => pointInRing(point, hole));
+}
+
+const EPSILON = 1e-12;
+
+function cross(a: Position, b: Position, c: Position) {
+  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
+}
+
+function onSegment(a: Position, b: Position, p: Position) {
+  if (Math.abs(cross(a, b, p)) > EPSILON) return false;
+  return p[0] >= Math.min(a[0], b[0]) - EPSILON &&
+    p[0] <= Math.max(a[0], b[0]) + EPSILON &&
+    p[1] >= Math.min(a[1], b[1]) - EPSILON &&
+    p[1] <= Math.max(a[1], b[1]) + EPSILON;
+}
+
+function segmentsIntersect(a: Position, b: Position, c: Position, d: Position) {
+  const abC = cross(a, b, c);
+  const abD = cross(a, b, d);
+  const cdA = cross(c, d, a);
+  const cdB = cross(c, d, b);
+
+  if (Math.abs(abC) <= EPSILON && onSegment(a, b, c)) return true;
+  if (Math.abs(abD) <= EPSILON && onSegment(a, b, d)) return true;
+  if (Math.abs(cdA) <= EPSILON && onSegment(c, d, a)) return true;
+  if (Math.abs(cdB) <= EPSILON && onSegment(c, d, b)) return true;
+
+  return (abC > EPSILON) !== (abD > EPSILON) &&
+    (cdA > EPSILON) !== (cdB > EPSILON);
+}
+
+function ringsIntersect(a: number[][], b: number[][]) {
+  for (let i = 1; i < a.length; i++) {
+    for (let j = 1; j < b.length; j++) {
+      if (segmentsIntersect(a[i - 1] as Position, a[i] as Position, b[j - 1] as Position, b[j] as Position)) return true;
+    }
+  }
+  return false;
+}
+
+function polygonsIntersect(a: number[][][], b: number[][][]) {
+  const ar = a[0], br = b[0];
+  if (!ar || !br) return false;
+  return ringsIntersect(ar, br) ||
+    pointInPolygon(ar[0] as Position, b) ||
+    pointInPolygon(br[0] as Position, a);
+}
+
+export function rainPolygonIntersectsAdministrativeArea(rain: HeavyRainPolygon, area: AdministrativeArea) {
+  const rainPolygon = rain.coordinates;
+  const areaPolygons = area.geometry.type === "Polygon"
+    ? [area.geometry.coordinates as number[][][]]
+    : area.geometry.coordinates as number[][][][];
+  const rainBounds = polygonBounds(rainPolygon);
+  return areaPolygons.some((polygon) =>
+    boundsIntersect(rainBounds, polygonBounds(polygon)) && polygonsIntersect(rainPolygon, polygon),
+  );
+}
+
+// N03 geometry is immutable during a watch. Cache bounds by area identity so
+// repeated forecast frames do not rescan every coastline vertex.
+type PreparedArea = {
+  area: AdministrativeArea;
+  polygons: Array<{ polygon: number[][][]; bounds: Bounds }>;
+  west: number; south: number; east: number; north: number;
+};
+const preparedAreaCache = new WeakMap<AdministrativeArea, PreparedArea>();
+function prepareArea(area: AdministrativeArea): PreparedArea {
+  const cached = preparedAreaCache.get(area);
+  if (cached) return cached;
+  const geometry = area.geometry.type === "Polygon"
+    ? [area.geometry.coordinates as number[][][]]
+    : area.geometry.coordinates as number[][][][];
+  const polygons = geometry.map((polygon) => ({ polygon, bounds: polygonBounds(polygon) }));
+  const prepared: PreparedArea = {
+    area, polygons,
+    west: Math.min(...polygons.map(({ bounds }) => bounds[0])),
+    south: Math.min(...polygons.map(({ bounds }) => bounds[1])),
+    east: Math.max(...polygons.map(({ bounds }) => bounds[2])),
+    north: Math.max(...polygons.map(({ bounds }) => bounds[3])),
+  };
+  preparedAreaCache.set(area, prepared);
+  return prepared;
+}
+
+export function affectedAdministrativeAreas(rainPolygons: HeavyRainPolygon[], areas: AdministrativeArea[]) {
+  const rainWithBounds = rainPolygons.map((rain) => ({
+    rain,
+    bounds: polygonBounds(rain.coordinates),
+  }));
+  const areasWithBounds = areas.map(prepareArea);
+
+  return areasWithBounds
+    .filter(({ polygons, west, south, east, north }) =>
+      rainWithBounds.some(({ rain, bounds: rainBounds }) => {
+        if (west > rainBounds[2] || east < rainBounds[0] ||
+            south > rainBounds[3] || north < rainBounds[1]) return false;
+        return polygons.some(({ polygon, bounds: areaBounds }) =>
+          boundsIntersect(rainBounds, areaBounds) &&
+          polygonsIntersect(rain.coordinates, polygon),
+        );
+      }),
+    )
+    .map(({ area }) => area);
+}

```

### lib/weather/rain/lightRainBlueskyDelivery.test.ts

```text
diff --git a/lib/weather/rain/lightRainBlueskyDelivery.test.ts b/lib/weather/rain/lightRainBlueskyDelivery.test.ts
new file mode 100644
index 000000000..c74568537
--- /dev/null
+++ b/lib/weather/rain/lightRainBlueskyDelivery.test.ts
@@ -0,0 +1,52 @@
+import { describe, expect, it, vi } from "vitest";
+import { deliverLightRainPost, lightRainRecordKey } from "./lightRainBlueskyDelivery";
+
+const base = Date.parse("2026-11-12T16:45:00Z");
+const account = { did: "did:plc:test", handle: "test.bsky.social", appPassword: "example" };
+const post = { text: "雨の予報", key: lightRainRecordKey(base), validUntil: base + 300_000 };
+const uri = `at://${account.did}/app.bsky.feed.post/${post.key}`;
+const publicUrl = `https://bsky.app/profile/${account.did}/post/${post.key}`;
+const session = () => Response.json({ did: account.did, handle: account.handle, accessJwt: "example" });
+const absent = () => Response.json({ error: "RecordNotFound" }, { status: 400 });
+const existing = (text = post.text) => Response.json({ uri, cid: "example", value: { text } });
+const wait = () => Promise.resolve();
+
+describe("Bluesky light-rain delivery", () => {
+  it("uses one valid record key per basetime", () => {
+    expect(post.key).toMatch(/^[234567a-z]{13}$/);
+    expect(lightRainRecordKey(base + 300_000)).not.toBe(post.key);
+  });
+
+  it("reconciles a successful write with a lost response without reposting", async () => {
+    const fetcher = vi.fn<typeof fetch>()
+      .mockResolvedValueOnce(session()).mockResolvedValueOnce(absent())
+      .mockRejectedValueOnce(new Error("connection lost")).mockResolvedValueOnce(existing());
+    await expect(deliverLightRainPost(account, post, fetcher, () => base, wait)).resolves.toBe(publicUrl);
+    expect(fetcher.mock.calls.filter(([url]) => String(url).includes("createRecord"))).toHaveLength(1);
+  });
+
+  it("retries a transient failure only with the same record key", async () => {
+    const fetcher = vi.fn<typeof fetch>()
+      .mockResolvedValueOnce(session()).mockResolvedValueOnce(absent())
+      .mockResolvedValueOnce(Response.json({}, { status: 503 }))
+      .mockResolvedValueOnce(absent()).mockResolvedValueOnce(absent())
+      .mockResolvedValueOnce(Response.json({ uri, cid: "example" }));
+    await expect(deliverLightRainPost(account, post, fetcher, () => base, wait)).resolves.toBe(publicUrl);
+    const writes = fetcher.mock.calls.filter(([url]) => String(url).includes("createRecord"));
+    expect(writes.map(([, init]) => JSON.parse(String(init?.body)).rkey)).toEqual([post.key, post.key]);
+  });
+
+  it("stops on a record collision without attempting a write", async () => {
+    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(session()).mockResolvedValueOnce(existing("別の投稿"));
+    await expect(deliverLightRainPost(account, post, fetcher, () => base, wait)).rejects.toThrow("different content");
+    expect(fetcher).toHaveBeenCalledTimes(2);
+  });
+
+  it("stops when the authenticated account differs or the forecast is expired", async () => {
+    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(session());
+    await expect(deliverLightRainPost({ ...account, did: "did:plc:other" }, post, fetcher, () => base))
+      .rejects.toThrow("differs");
+    await expect(deliverLightRainPost(account, post, fetcher, () => post.validUntil)).rejects.toThrow("expired");
+    expect(fetcher).toHaveBeenCalledTimes(1);
+  });
+});

```

### lib/weather/rain/lightRainBlueskyDelivery.ts

```text
diff --git a/lib/weather/rain/lightRainBlueskyDelivery.ts b/lib/weather/rain/lightRainBlueskyDelivery.ts
new file mode 100644
index 000000000..6e1fb1665
--- /dev/null
+++ b/lib/weather/rain/lightRainBlueskyDelivery.ts
@@ -0,0 +1,113 @@
+import { setTimeout as delay } from "node:timers/promises";
+
+const COLLECTION = "app.bsky.feed.post";
+const ALPHABET = "234567abcdefghijklmnopqrstuvwxyz";
+
+type Account = { handle: string; did: string; appPassword: string };
+type ForecastPost = { text: string; key: string; validUntil: number };
+
+class RpcError extends Error {
+  constructor(readonly status: number, readonly code: string) {
+    super(`Bluesky RPC failed (${status})`);
+  }
+}
+
+/** One valid AT Protocol TID per forecast cycle for this publisher. */
+export function lightRainRecordKey(baseTimeMs: number): string {
+  if (!Number.isSafeInteger(baseTimeMs) || baseTimeMs <= 0 || baseTimeMs % 300_000 !== 0) {
+    throw new Error("Invalid five-minute JMA basetime");
+  }
+  let value = (BigInt(baseTimeMs) * 1000n << 10n) | 219n;
+  let key = "";
+  for (let i = 0; i < 13; i++) {
+    key = ALPHABET[Number(value & 31n)] + key;
+    value >>= 5n;
+  }
+  if (value) throw new Error("Basetime exceeds the record-key range");
+  return key;
+}
+
+/** Use createRecord so an existing key can never overwrite a post. */
+export async function deliverLightRainPost(
+  account: Account,
+  post: ForecastPost,
+  fetcher: typeof fetch = fetch,
+  now: () => number = Date.now,
+  wait: (ms: number) => Promise<unknown> = delay,
+): Promise<string> {
+  if (!account.appPassword || !/^[a-z0-9.-]+$/.test(account.handle) ||
+    !/^did:(plc|web):[a-z0-9.:%-]+$/.test(account.did)) {
+    throw new Error("Bluesky account and existing app password are required");
+  }
+  if (!post.text || Buffer.byteLength(post.text) > 3000 ||
+    [...new Intl.Segmenter("ja").segment(post.text)].length > 300 ||
+    !/^[234567a-z]{13}$/.test(post.key)) {
+    throw new Error("Invalid Bluesky post");
+  }
+  const assertFresh = () => {
+    if (!Number.isFinite(post.validUntil) || now() >= post.validUntil) {
+      throw new Error("Forecast expired before Bluesky delivery");
+    }
+  };
+  const rpc = async (method: string, input: RequestInit) => {
+    let response: Response;
+    try {
+      response = await fetcher("https://bsky.social/xrpc/" + method, {
+        ...input,
+        redirect: "error",
+        signal: AbortSignal.timeout(10_000),
+      });
+    } catch {
+      throw new RpcError(0, "TransportError");
+    }
+    const body = await response.json().catch(() => null);
+    if (!response.ok || !body) throw new RpcError(response.status, body?.error ?? "");
+    return body;
+  };
+
+  assertFresh();
+  const session = await rpc("com.atproto.server.createSession", {
+    method: "POST",
+    headers: { "content-type": "application/json" },
+    body: JSON.stringify({ identifier: account.handle, password: account.appPassword }),
+  });
+  if (session.did !== account.did || session.handle !== account.handle || typeof session.accessJwt !== "string") {
+    throw new Error("Bluesky authenticated account differs from the expected account");
+  }
+  const headers = { authorization: `Bearer ${session.accessJwt}` };
+  const identity = { repo: account.did, collection: COLLECTION, rkey: post.key };
+  const uri = `at://${account.did}/${COLLECTION}/${post.key}`;
+  const publicUrl = `https://bsky.app/profile/${account.did}/post/${post.key}`;
+  const readExisting = async () => {
+    try {
+      const found = await rpc("com.atproto.repo.getRecord?" + new URLSearchParams(identity), { headers });
+      if (found.uri !== uri || !found.cid || found.value?.text !== post.text) {
+        throw new Error("Bluesky record key is already associated with different content");
+      }
+      return true;
+    } catch (error) {
+      if (error instanceof RpcError && [400, 404].includes(error.status) && error.code === "RecordNotFound") return false;
+      throw error;
+    }
+  };
+  const record = { $type: COLLECTION, text: post.text, createdAt: new Date(now()).toISOString(), langs: ["ja"] };
+  for (let attempt = 0; attempt < 3; attempt++) {
+    if (await readExisting()) return publicUrl;
+    assertFresh();
+    try {
+      const created = await rpc("com.atproto.repo.createRecord", {
+        method: "POST",
+        headers: { ...headers, "content-type": "application/json" },
+        body: JSON.stringify({ ...identity, record, validate: true }),
+      });
+      if (created.uri === uri && created.cid) return publicUrl;
+      throw new RpcError(0, "UnconfirmedWrite");
+    } catch (error) {
+      // Reconcile ambiguous responses and races before considering another write.
+      if (await readExisting()) return publicUrl;
+      if (!(error instanceof RpcError) || ![0, 429, 500, 502, 503, 504].includes(error.status) || attempt === 2) throw error;
+      await wait(1000 * (attempt + 1));
+    }
+  }
+  throw new Error("Bluesky delivery unconfirmed");
+}

```

### lib/weather/rain/lightRainMunicipalities.test.ts

```text
diff --git a/lib/weather/rain/lightRainMunicipalities.test.ts b/lib/weather/rain/lightRainMunicipalities.test.ts
new file mode 100644
index 000000000..1f5479b5a
--- /dev/null
+++ b/lib/weather/rain/lightRainMunicipalities.test.ts
@@ -0,0 +1,98 @@
+import { describe, expect, it } from "vitest";
+import { PNG } from "pngjs";
+import { municipalitiesForLightRainTile } from "./lightRainMunicipalities";
+import { affectedAdministrativeAreas, type AdministrativeArea, type HeavyRainPolygon } from "./lightRainAdministrativeAreas";
+
+describe("isolated 1mm N03 municipality intersection", () => {
+  it("includes a municipality touched by a rainy pixel edge, not only its center", () => {
+    const tile = new PNG({ width: 256, height: 256 });
+    tile.data.fill(0);
+    tile.data.set([160, 210, 255, 255], 0);
+    // z4 tile (14,6), first pixel spans longitudes 135..135.087890625.
+    // Thin N03 polygon near western pixel edge, away from its center.
+    const area: AdministrativeArea = {
+      code: "test-1", prefecture: "検証県", municipality: "境界市",
+      geometry: { type: "Polygon", coordinates: [[
+        [135.001, 44.99], [135.005, 44.99], [135.005, 45.0],
+        [135.001, 45.0], [135.001, 44.99],
+      ]] },
+    };
+    // Use a synthetic polygon centered inside the first pixel's real latitude bounds.
+    const lat = (y: number) => Math.atan(Math.sinh(Math.PI - 2 * Math.PI * y / 4096)) * 180 / Math.PI;
+    const north = lat(6 * 256), south = lat(6 * 256 + 1);
+    area.geometry.coordinates = [[
+      [135.001, south + 0.001], [135.005, south + 0.001],
+      [135.005, north - 0.001], [135.001, north - 0.001],
+      [135.001, south + 0.001],
+    ]];
+    expect(municipalitiesForLightRainTile(PNG.sync.write(tile), 4, 14, 6, [area]))
+      .toEqual([{ code: "test-1", prefecture: "検証県", municipality: "境界市" }]);
+  });
+  it("reuses prepared N03 geometry across forecast frames without changing edge matches", () => {
+    const tile = new PNG({ width: 256, height: 256 });
+    tile.data.fill(0);
+    tile.data.set([160, 210, 255, 255], 0);
+    const lat = (y: number) => Math.atan(Math.sinh(Math.PI - 2 * Math.PI * y / 4096)) * 180 / Math.PI;
+    const north = lat(6 * 256), south = lat(6 * 256 + 1);
+    const area: AdministrativeArea = {
+      code: "cache-edge", prefecture: "検証県", municipality: "沿岸市",
+      geometry: { type: "Polygon", coordinates: [[
+        [135.001, south + 0.001], [135.005, south + 0.001],
+        [135.005, north - 0.001], [135.001, north - 0.001],
+        [135.001, south + 0.001],
+      ]] },
+    };
+    const buffer = PNG.sync.write(tile);
+    const first = municipalitiesForLightRainTile(buffer, 4, 14, 6, [area]);
+    const second = municipalitiesForLightRainTile(buffer, 4, 14, 6, [area]);
+    expect(first).toEqual([{ code: "cache-edge", prefecture: "検証県", municipality: "沿岸市" }]);
+    expect(second).toEqual(first);
+    const dry = new PNG({ width: 256, height: 256 });
+    dry.data.fill(0);
+    expect(municipalitiesForLightRainTile(PNG.sync.write(dry), 4, 14, 6, [area])).toEqual([]);
+  });
+  it("matches the original footprint matcher across repeated changing rain frames", () => {
+    const zoom = 4, tileX = 14, tileY = 6;
+    const size = 256 * 2 ** zoom;
+    const lon = (x: number) => x / size * 360 - 180;
+    const lat = (y: number) => Math.atan(Math.sinh(Math.PI - 2 * Math.PI * y / size)) * 180 / Math.PI;
+    const rect = (left: number, top: number, right: number, bottom: number) => [[
+      [lon(left), lat(top)], [lon(right), lat(top)], [lon(right), lat(bottom)],
+      [lon(left), lat(bottom)], [lon(left), lat(top)],
+    ]];
+    const areas: AdministrativeArea[] = [
+      { code: "a", prefecture: "A", municipality: "A", geometry: {
+        type: "Polygon", coordinates: rect(14 * 256, 6 * 256, 14 * 256 + 3, 6 * 256 + 3),
+      } },
+      { code: "b", prefecture: "B", municipality: "B", geometry: {
+        type: "MultiPolygon", coordinates: [
+          rect(14 * 256 + 5, 6 * 256 + 5, 14 * 256 + 8, 6 * 256 + 8),
+          rect(14 * 256 + 9, 6 * 256 + 9, 14 * 256 + 12, 6 * 256 + 12),
+        ],
+      } },
+    ];
+    for (const rainy of [[[0, 0], [6, 6]], [[1, 1], [10, 10]], [[20, 20]], [[0, 0], [6, 6]]]) {
+      const tile = new PNG({ width: 256, height: 256 });
+      tile.data.fill(0);
+      const footprints: HeavyRainPolygon[] = [];
+      for (const [px, py] of rainy) {
+        tile.data.set([160, 210, 255, 255], (py * 256 + px) * 4);
+        const x = tileX * 256 + px, y = tileY * 256 + py;
+        footprints.push({ coordinates: [[
+          [lon(x), lat(y)], [lon(x + 1), lat(y)],
+          [lon(x + 1), lat(y + 1)], [lon(x), lat(y + 1)], [lon(x), lat(y)],
+        ]] });
+      }
+      const expected = affectedAdministrativeAreas(footprints, areas)
+        .map(({ code, prefecture, municipality }) => ({ code, prefecture, municipality }));
+      expect(municipalitiesForLightRainTile(PNG.sync.write(tile), zoom, tileX, tileY, areas))
+        .toEqual(expected);
+    }
+  });
+  it("returns no municipalities when no rain pixels exist", () => {
+    const tile = new PNG({ width: 256, height: 256 });
+    tile.data.fill(0);
+    expect(municipalitiesForLightRainTile(PNG.sync.write(tile), 4, 14, 6, []))
+      .toEqual([]);
+  });
+});

```

### lib/weather/rain/lightRainMunicipalities.ts

```text
diff --git a/lib/weather/rain/lightRainMunicipalities.ts b/lib/weather/rain/lightRainMunicipalities.ts
new file mode 100644
index 000000000..09d161800
--- /dev/null
+++ b/lib/weather/rain/lightRainMunicipalities.ts
@@ -0,0 +1,77 @@
+import { affectedAdministrativeAreas, type AdministrativeArea, type HeavyRainPolygon } from "./lightRainAdministrativeAreas";
+import { locateJmaRainPixelsAtLeast1mm } from "./lightRainProof";
+
+// Cache exact pixel-footprint intersections across forecast frames. Values:
+// 0 = not evaluated, 1 = no intersection, 2 = intersects.
+// Bound memory to 64 MiB; cache keys include area identity and tile coordinates.
+const MAX_MASK_BYTES = 64 * 1024 * 1024;
+const PIXELS_PER_TILE = 256 * 256;
+const masks = new Map<string, { area: AdministrativeArea; values: Uint8Array }>();
+let maskBytes = 0;
+const areaIds = new WeakMap<AdministrativeArea, number>();
+let nextAreaId = 0;
+function areaId(area: AdministrativeArea): number {
+  let id = areaIds.get(area);
+  if (id === undefined) { id = ++nextAreaId; areaIds.set(area, id); }
+  return id;
+}
+function pixelMask(area: AdministrativeArea, zoom: number, tileX: number, tileY: number): Uint8Array {
+  const key = `${areaId(area)}:${zoom}:${tileX}:${tileY}`;
+  const existing = masks.get(key);
+  if (existing && existing.area === area) {
+    masks.delete(key);
+    masks.set(key, existing);
+    return existing.values;
+  }
+  while (maskBytes + PIXELS_PER_TILE > MAX_MASK_BYTES) {
+    const oldest = masks.keys().next().value;
+    if (oldest === undefined) break;
+    masks.delete(oldest);
+    maskBytes -= PIXELS_PER_TILE;
+  }
+  const values = new Uint8Array(PIXELS_PER_TILE);
+  masks.set(key, { area, values });
+  maskBytes += PIXELS_PER_TILE;
+  return values;
+}
+
+/** Proof-only N03 municipality intersection; every rainy pixel's entire
+ * footprint is tested, including edges and holes. No stride or center shortcut.
+ * Cached decisions are exact results from the existing geometry matcher.
+ */
+export function municipalitiesForLightRainTile(
+  tile: Buffer, zoom: number, tileX: number, tileY: number, areas: AdministrativeArea[],
+): Array<Pick<AdministrativeArea, "code" | "prefecture" | "municipality">> {
+  const pixels = locateJmaRainPixelsAtLeast1mm(tile, zoom, tileX, tileY);
+  if (!pixels.length || !areas.length) return [];
+  const size = 256 * 2 ** zoom;
+  const longitude = (x: number) => x / size * 360 - 180;
+  const latitude = (y: number) => Math.atan(Math.sinh(Math.PI - 2 * Math.PI * y / size)) * 180 / Math.PI;
+  const footprint = new Map<number, HeavyRainPolygon>();
+  function rainFootprint(pixelX: number, pixelY: number): HeavyRainPolygon {
+    const index = pixelY * 256 + pixelX;
+    const cached = footprint.get(index);
+    if (cached) return cached;
+    const x = tileX * 256 + pixelX, y = tileY * 256 + pixelY;
+    const w = longitude(x), e = longitude(x + 1), n = latitude(y), s = latitude(y + 1);
+    const polygon: HeavyRainPolygon = { coordinates: [[[w, n], [e, n], [e, s], [w, s], [w, n]]] };
+    footprint.set(index, polygon);
+    return polygon;
+  }
+  const matched: Array<Pick<AdministrativeArea, "code" | "prefecture" | "municipality">> = [];
+  for (const area of areas) {
+    const mask = pixelMask(area, zoom, tileX, tileY);
+    let hit = false;
+    for (const { pixelX, pixelY } of pixels) {
+      const index = pixelY * 256 + pixelX;
+      let decision = mask[index];
+      if (decision === 0) {
+        decision = affectedAdministrativeAreas([rainFootprint(pixelX, pixelY)], [area]).length ? 2 : 1;
+        mask[index] = decision;
+      }
+      if (decision === 2) { hit = true; break; }
+    }
+    if (hit) matched.push({ code: area.code, prefecture: area.prefecture, municipality: area.municipality });
+  }
+  return matched;
+}

```

### lib/weather/rain/lightRainN03LocalProof.test.ts

```text
diff --git a/lib/weather/rain/lightRainN03LocalProof.test.ts b/lib/weather/rain/lightRainN03LocalProof.test.ts
new file mode 100644
index 000000000..2910cb97e
--- /dev/null
+++ b/lib/weather/rain/lightRainN03LocalProof.test.ts
@@ -0,0 +1,20 @@
+import { describe, expect, it } from "vitest";
+import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
+import { tmpdir } from "node:os";
+import { join } from "node:path";
+import { loadPreparedN03ForProof } from "./lightRainN03LocalProof";
+
+describe("read-only prepared N03 adapter", () => {
+  it("validates municipality code and polygon data without storage access", () => {
+    const dir = mkdtempSync(join(tmpdir(), "n03-light-proof-"));
+    const path = join(dir, "13.areas.json");
+    try {
+      writeFileSync(path, JSON.stringify([{
+        code: "13101", prefecture: "東京都", municipality: "千代田区",
+        geometry: { type: "Polygon", coordinates: [[[139.7,35.6],[139.8,35.6],[139.8,35.7],[139.7,35.7],[139.7,35.6]]] },
+      }]));
+      expect(loadPreparedN03ForProof(path, "13").map(a => a.municipality)).toEqual(["千代田区"]);
+      expect(() => loadPreparedN03ForProof(path, "14")).toThrow("Invalid N03 municipality");
+    } finally { rmSync(dir, { recursive: true, force: true }); }
+  });
+});

```

### lib/weather/rain/lightRainN03LocalProof.ts

```text
diff --git a/lib/weather/rain/lightRainN03LocalProof.ts b/lib/weather/rain/lightRainN03LocalProof.ts
new file mode 100644
index 000000000..ae7c4fb25
--- /dev/null
+++ b/lib/weather/rain/lightRainN03LocalProof.ts
@@ -0,0 +1,32 @@
+import { readFileSync } from "node:fs";
+import type { AdministrativeArea } from "./lightRainAdministrativeAreas";
+import { municipalitiesForLightRainTile } from "./lightRainMunicipalities";
+
+/** Offline/read-only proof using prepared N03 .areas.json from PR #59.
+ * Never downloads production Storage data or writes to it.
+ */
+export function loadPreparedN03ForProof(path: string, expectedPrefectureCode: string): AdministrativeArea[] {
+  if (!/^\d{2}$/.test(expectedPrefectureCode)) throw new Error("Invalid prefecture code");
+  const parsed: unknown = JSON.parse(readFileSync(path, "utf8"));
+  if (!Array.isArray(parsed) || parsed.length === 0) throw new Error("Missing N03 municipality data");
+  const areas: AdministrativeArea[] = parsed.map((item: unknown) => {
+    if (!item || typeof item !== "object") throw new Error("Invalid N03 entry");
+    const a = item as Partial<AdministrativeArea>;
+    if (typeof a.code !== "string" || !/^\d{5}$/.test(a.code) ||
+      !a.code.startsWith(expectedPrefectureCode) ||
+      typeof a.prefecture !== "string" || !a.prefecture ||
+      typeof a.municipality !== "string" || !a.municipality ||
+      !a.geometry || !["Polygon", "MultiPolygon"].includes(a.geometry.type) ||
+      !Array.isArray(a.geometry.coordinates)) throw new Error("Invalid N03 municipality identity/geometry");
+    return a as AdministrativeArea;
+  });
+  if (new Set(areas.map(a => a.code)).size !== areas.length) throw new Error("Duplicate N03 municipality code");
+  return areas;
+}
+
+export function proveLightRainMunicipalitiesFromLocalN03(
+  tile: Buffer, zoom: number, tileX: number, tileY: number, n03Path: string, prefectureCode: string,
+) {
+  return municipalitiesForLightRainTile(tile, zoom, tileX, tileY,
+    loadPreparedN03ForProof(n03Path, prefectureCode));
+}

```

### lib/weather/rain/lightRainNationwideN03.test.ts

```text
diff --git a/lib/weather/rain/lightRainNationwideN03.test.ts b/lib/weather/rain/lightRainNationwideN03.test.ts
new file mode 100644
index 000000000..bf69b213f
--- /dev/null
+++ b/lib/weather/rain/lightRainNationwideN03.test.ts
@@ -0,0 +1,65 @@
+import { strict as assert } from "node:assert";
+import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
+import { tmpdir } from "node:os";
+import { join } from "node:path";
+import { test } from "vitest";
+import { ALL_PREFECTURE_CODES, loadNationwidePreparedN03, requireCompleteNationwideN03 } from "./lightRainNationwideN03";
+
+test("all 47 official prefecture codes are included exactly once", () => {
+  assert.equal(ALL_PREFECTURE_CODES.length, 47);
+  assert.equal(new Set(ALL_PREFECTURE_CODES).size, 47);
+  assert.equal(ALL_PREFECTURE_CODES[0], "01");
+  assert.equal(ALL_PREFECTURE_CODES[46], "47");
+  assert.ok(ALL_PREFECTURE_CODES.includes("04")); // Miyagi
+});
+
+test("missing prefectures are explicit and never treated as no rain", () => {
+  const root = mkdtempSync(join(tmpdir(), "n03-47-"));
+  try {
+    const partial = [{ code: "04101", prefecture: "宮城県", municipality: "仙台市", geometry: { type: "Polygon", coordinates: [[[140,38],[141,38],[141,39],[140,38]]] } }];
+    writeFileSync(join(root, "04.areas.json"), JSON.stringify(partial));
+    const result = loadNationwidePreparedN03(root);
+    assert.equal(result.complete, false);
+    assert.equal(result.prefectures, 1);
+    assert.equal(result.municipalities, 1);
+    assert.equal(result.missing.length, 46);
+    assert.ok(!result.missing.includes("04"));
+    assert.throws(() => requireCompleteNationwideN03(root), /INCOMPLETE_N03_COVERAGE/);
+  } finally {
+    rmSync(root, { recursive: true, force: true });
+  }
+});
+
+test("prefecture name collisions are rejected even when codes differ", () => {
+  const root = mkdtempSync(join(tmpdir(), "n03-47-"));
+  try {
+    for (const code of ["01", "02"]) {
+      writeFileSync(join(root, code + ".areas.json"), JSON.stringify([{
+        code: code + "001", prefecture: "same-name", municipality: "test-city",
+        geometry: { type: "Polygon", coordinates: [[[140,38],[141,38],[141,39],[140,38]]] }
+      }]));
+    }
+    assert.throws(() => loadNationwidePreparedN03(root), /Duplicate N03 prefecture name/);
+  } finally {
+    rmSync(root, { recursive: true, force: true });
+  }
+});
+
+test("all 47 prepared files load with code identity", () => {
+  const root = mkdtempSync(join(tmpdir(), "n03-47-"));
+  try {
+    for (const code of ALL_PREFECTURE_CODES) {
+      writeFileSync(join(root, code + ".areas.json"), JSON.stringify([{
+        code: code + "001", prefecture: "test-prefecture-" + code, municipality: "test-city",
+        geometry: { type: "Polygon", coordinates: [[[140,38],[141,38],[141,39],[140,38]]] }
+      }]));
+    }
+    const result = requireCompleteNationwideN03(root);
+    assert.equal(result.complete, true);
+    assert.equal(result.prefectures, 47);
+    assert.equal(result.municipalities, 47);
+    assert.deepEqual(result.missing, []);
+  } finally {
+    rmSync(root, { recursive: true, force: true });
+  }
+});

```

### lib/weather/rain/lightRainNationwideN03.ts

```text
diff --git a/lib/weather/rain/lightRainNationwideN03.ts b/lib/weather/rain/lightRainNationwideN03.ts
new file mode 100644
index 000000000..3ffa840be
--- /dev/null
+++ b/lib/weather/rain/lightRainNationwideN03.ts
@@ -0,0 +1,50 @@
+import { existsSync } from "node:fs";
+import { join } from "node:path";
+import type { AdministrativeArea } from "./lightRainAdministrativeAreas";
+import { loadPreparedN03ForProof } from "./lightRainN03LocalProof";
+
+/** Read-only nationwide adapter for PR #59's prepared <code>.areas.json assets.
+ * Never substitutes an absent prefecture with an empty/rainless result.
+ * Production routes, Storage and notifications do not import this module.
+ */
+export const ALL_PREFECTURE_CODES = Array.from({ length: 47 }, (_, i) => String(i + 1).padStart(2, "0"));
+
+export type NationwideN03Coverage = {
+  complete: boolean;
+  prefectures: number;
+  municipalities: number;
+  missing: string[];
+  areas: AdministrativeArea[];
+};
+
+export function loadNationwidePreparedN03(root: string): NationwideN03Coverage {
+  const areas: AdministrativeArea[] = [];
+  const missing: string[] = [];
+  const codes = new Set<string>();
+  const prefectureNames = new Set<string>();
+  for (const prefectureCode of ALL_PREFECTURE_CODES) {
+    const file = join(root, prefectureCode + ".areas.json");
+    if (!existsSync(file)) {
+      missing.push(prefectureCode);
+      continue;
+    }
+    const loaded = loadPreparedN03ForProof(file, prefectureCode);
+    const names = new Set(loaded.map(area => area.prefecture));
+    if (names.size !== 1) throw new Error("Conflicting prefecture names for N03 code " + prefectureCode);
+    const name = loaded[0].prefecture;
+    if (prefectureNames.has(name)) throw new Error("Duplicate N03 prefecture name " + name);
+    prefectureNames.add(name);
+    for (const area of loaded) {
+      if (codes.has(area.code)) throw new Error("Duplicate nationwide N03 code " + area.code);
+      codes.add(area.code);
+      areas.push(area);
+    }
+  }
+  return { complete: missing.length === 0, prefectures: 47 - missing.length, municipalities: codes.size, missing, areas };
+}
+
+export function requireCompleteNationwideN03(root: string): NationwideN03Coverage {
+  const coverage = loadNationwidePreparedN03(root);
+  if (!coverage.complete) throw new Error("INCOMPLETE_N03_COVERAGE: missing prefectures " + coverage.missing.join(","));
+  return coverage;
+}

```

### lib/weather/rain/lightRainOfficialN03.test.ts

```text
diff --git a/lib/weather/rain/lightRainOfficialN03.test.ts b/lib/weather/rain/lightRainOfficialN03.test.ts
new file mode 100644
index 000000000..6fc501855
--- /dev/null
+++ b/lib/weather/rain/lightRainOfficialN03.test.ts
@@ -0,0 +1,25 @@
+import { describe, expect, it } from "vitest";
+import { PNG } from "pngjs";
+import { parseOfficialN03ForLightRain } from "./lightRainOfficialN03";
+import { municipalitiesForLightRainTile } from "./lightRainMunicipalities";
+
+describe("official N03 GeoJSON conversion to 1mm rain intersection", () => {
+  it("merges split features for one municipality and resolves rain to its name", () => {
+    const geometry = { type: "Polygon" as const, coordinates: [[
+      [135, 0], [136, 0], [136, 1], [135, 1], [135, 0],
+    ]] };
+    const areas = parseOfficialN03ForLightRain({ type: "FeatureCollection", features: [
+      { type: "Feature", properties: { N03_001: "北海道", N03_004: "札幌市", N03_005: "南区", N03_007: "01106" }, geometry },
+      { type: "Feature", properties: { N03_001: "北海道", N03_004: "札幌市", N03_005: "南区", N03_007: "01106" }, geometry },
+    ] });
+    expect(areas).toHaveLength(1);
+    expect(areas[0].geometry.type).toBe("MultiPolygon");
+    const tile = new PNG({ width: 256, height: 256 });
+    tile.data.fill(0);
+    // Tile z4 x14 y7 covers 0..~21.9 degrees latitude; pixel 0 at ~21.9,
+    // so use pixel y=255 near the equator, with matching polygon 0..1 degrees.
+    tile.data.set([160, 210, 255, 255], (255 * 256) * 4);
+    expect(municipalitiesForLightRainTile(PNG.sync.write(tile), 4, 14, 7, areas))
+      .toEqual([{ code: "01106", prefecture: "北海道", municipality: "札幌市南区" }]);
+  });
+});

```

### lib/weather/rain/lightRainOfficialN03.ts

```text
diff --git a/lib/weather/rain/lightRainOfficialN03.ts b/lib/weather/rain/lightRainOfficialN03.ts
new file mode 100644
index 000000000..772f2c356
--- /dev/null
+++ b/lib/weather/rain/lightRainOfficialN03.ts
@@ -0,0 +1,29 @@
+import type { AdministrativeArea } from "./lightRainAdministrativeAreas";
+
+type N03Geometry = AdministrativeArea["geometry"];
+type N03Feature = { type: "Feature"; properties?: Record<string, unknown> | null; geometry: N03Geometry | null };
+export type N03FeatureCollection = { type: "FeatureCollection"; features: N03Feature[] };
+
+/** Reused PR #59 official N03 feature conversion, isolated from production. */
+export function parseOfficialN03ForLightRain(collection: N03FeatureCollection): AdministrativeArea[] {
+  if (collection.type !== "FeatureCollection" || !Array.isArray(collection.features)) throw new Error("Invalid N03 GeoJSON");
+  const merged = new Map<string, AdministrativeArea>();
+  for (const feature of collection.features) {
+    if (!feature.geometry || !["Polygon", "MultiPolygon"].includes(feature.geometry.type)) continue;
+    const p = feature.properties ?? {};
+    const prefecture = typeof p.N03_001 === "string" ? p.N03_001.trim() : "";
+    const city = typeof p.N03_004 === "string" ? p.N03_004.trim() : "";
+    const ward = typeof p.N03_005 === "string" ? p.N03_005.trim() : "";
+    const code = typeof p.N03_007 === "string" ? p.N03_007.trim() : "";
+    if (!prefecture || !city || !/^\d{5}$/.test(code)) continue;
+    const municipality = city + ward;
+    const next: AdministrativeArea = { code, prefecture, municipality, geometry: feature.geometry };
+    const previous = merged.get(code);
+    if (!previous) { merged.set(code, next); continue; }
+    if (previous.prefecture !== prefecture || previous.municipality !== municipality) throw new Error("Conflicting N03 municipality identity");
+    const polygons = (a: AdministrativeArea): number[][][][] =>
+      a.geometry.type === "Polygon" ? [a.geometry.coordinates as number[][][]] : a.geometry.coordinates as number[][][][];
+    previous.geometry = { type: "MultiPolygon", coordinates: [...polygons(previous), ...polygons(next)] };
+  }
+  return [...merged.values()];
+}

```

### lib/weather/rain/lightRainPixelMaskLoader.test.ts

```text
diff --git a/lib/weather/rain/lightRainPixelMaskLoader.test.ts b/lib/weather/rain/lightRainPixelMaskLoader.test.ts
new file mode 100644
index 000000000..a16fd1fa5
--- /dev/null
+++ b/lib/weather/rain/lightRainPixelMaskLoader.test.ts
@@ -0,0 +1,38 @@
+import { describe, expect, it } from "vitest";
+import { createHash } from "node:crypto";
+import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
+import { tmpdir } from "node:os";
+import { join } from "node:path";
+import { openNationwidePixelMasks } from "./lightRainPixelMaskLoader";
+import { encodeTilePixelMasks, MASK_BYTES } from "./lightRainPixelMasks";
+
+describe("strict nationwide LRPM loader", () => {
+  it("validates N03 version, checksum, tile identity and missing coverage", () => {
+    const root = mkdtempSync(join(tmpdir(), "lrpm-"));
+    try {
+      const relative = "z10/885/407.bin";
+      mkdirSync(join(root, "z10", "885"), { recursive: true });
+      const bytes = encodeTilePixelMasks({
+        zoom: 10, tileX: 885, tileY: 407,
+        entries: [{ code: "35001", mask: new Uint8Array(MASK_BYTES).fill(1) }],
+      });
+      writeFileSync(join(root, relative), bytes);
+      const manifest = {
+        format: "light-rain-pixel-masks", formatVersion: 1, algorithmVersion: 1,
+        n03Version: "20260101", zoom: 10,
+        prefectures: Array.from({ length: 47 }, (_, i) => String(i + 1).padStart(2, "0")),
+        municipalities: 1905, tiles: 1,
+        files: { [relative]: { bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") } },
+      };
+      writeFileSync(join(root, "manifest.json"), JSON.stringify(manifest));
+      const loader = openNationwidePixelMasks(root, "20260101");
+      expect(loader.load(885, 407).entries[0].code).toBe("35001");
+      expect(() => loader.load(885, 408)).toThrow("PIXEL_MASK_MISSING");
+      expect(() => openNationwidePixelMasks(root, "20270101")).toThrow("PIXEL_MASK_MANIFEST_INCOMPATIBLE");
+      writeFileSync(join(root, relative), Buffer.alloc(bytes.length));
+      expect(() => loader.load(885, 407)).toThrow("PIXEL_MASK_CHECKSUM_MISMATCH");
+    } finally {
+      rmSync(root, { recursive: true, force: true });
+    }
+  });
+});

```

### lib/weather/rain/lightRainPixelMaskLoader.ts

```text
diff --git a/lib/weather/rain/lightRainPixelMaskLoader.ts b/lib/weather/rain/lightRainPixelMaskLoader.ts
new file mode 100644
index 000000000..43da322a2
--- /dev/null
+++ b/lib/weather/rain/lightRainPixelMaskLoader.ts
@@ -0,0 +1,48 @@
+/** Strict, read-only loader for Muse's versioned LRPM z10 artifacts. */
+import { createHash } from "node:crypto";
+import { readFileSync } from "node:fs";
+import { join } from "node:path";
+import {
+  PIXEL_MASK_ALGORITHM_VERSION, PIXEL_MASK_FORMAT_VERSION,
+  decodeTilePixelMasks, type TilePixelMasks,
+} from "./lightRainPixelMasks";
+
+type Manifest = {
+  format: string; formatVersion: number; algorithmVersion: number;
+  n03Version: string; zoom: number; prefectures: string[];
+  municipalities: number; tiles: number;
+  files: Record<string, { bytes: number; sha256: string }>;
+};
+const ALL_PREFECTURES = Array.from({ length: 47 }, (_, i) => String(i + 1).padStart(2, "0"));
+export function openNationwidePixelMasks(root: string, n03Version: string) {
+  const manifest = JSON.parse(readFileSync(join(root, "manifest.json"), "utf8")) as Manifest;
+  if (manifest.format !== "light-rain-pixel-masks" ||
+      manifest.formatVersion !== PIXEL_MASK_FORMAT_VERSION ||
+      manifest.algorithmVersion !== PIXEL_MASK_ALGORITHM_VERSION ||
+      manifest.n03Version !== n03Version || manifest.zoom !== 10 ||
+      !Array.isArray(manifest.prefectures) ||
+      ALL_PREFECTURES.some(p => !manifest.prefectures.includes(p)) ||
+      !manifest.files || Object.keys(manifest.files).length !== manifest.tiles ||
+      !Number.isInteger(manifest.municipalities) || manifest.municipalities <= 0) {
+    throw new Error("PIXEL_MASK_MANIFEST_INCOMPATIBLE");
+  }
+  // The generated nationwide manifest is only ~100KB; never retain all
+  // 35.9MiB of masks in memory. Read a tile on demand.
+  return {
+    load(tileX: number, tileY: number): TilePixelMasks {
+      const relative = `z10/${tileX}/${tileY}.bin`;
+      const meta = manifest.files[relative];
+      if (!meta) throw new Error(`PIXEL_MASK_MISSING: ${relative}`);
+      const bytes = readFileSync(join(root, relative));
+      if (bytes.length !== meta.bytes ||
+          createHash("sha256").update(bytes).digest("hex") !== meta.sha256) {
+        throw new Error(`PIXEL_MASK_CHECKSUM_MISMATCH: ${relative}`);
+      }
+      const masks = decodeTilePixelMasks(bytes);
+      if (masks.zoom !== 10 || masks.tileX !== tileX || masks.tileY !== tileY) {
+        throw new Error(`PIXEL_MASK_TILE_MISMATCH: ${relative}`);
+      }
+      return masks;
+    },
+  };
+}

```

### lib/weather/rain/lightRainPixelMasks.test.ts

```text
diff --git a/lib/weather/rain/lightRainPixelMasks.test.ts b/lib/weather/rain/lightRainPixelMasks.test.ts
new file mode 100644
index 000000000..b745a13f2
--- /dev/null
+++ b/lib/weather/rain/lightRainPixelMasks.test.ts
@@ -0,0 +1,219 @@
+import { describe, expect, it } from "vitest";
+import { PNG } from "pngjs";
+import {
+  affectedAdministrativeAreas,
+  type AdministrativeArea,
+} from "./lightRainAdministrativeAreas";
+import { municipalitiesForLightRainTile } from "./lightRainMunicipalities";
+import {
+  MASK_BYTES,
+  PIXELS_PER_TILE,
+  computeAreaPixelMask,
+  computeAreaPixelMaskFast,
+  decodeTilePixelMasks,
+  encodeTilePixelMasks,
+  maskHasPixel,
+  municipalitiesForLightRainTileWithMasks,
+  pixelFootprint,
+  type TilePixelMasks,
+} from "./lightRainPixelMasks";
+
+// Geometry helpers in the same slippy-map terms as the production matcher.
+const size = (zoom: number) => 256 * 2 ** zoom;
+const lon = (zoom: number, x: number) => x / size(zoom) * 360 - 180;
+const lat = (zoom: number, y: number) =>
+  Math.atan(Math.sinh(Math.PI - 2 * Math.PI * y / size(zoom))) * 180 / Math.PI;
+/** Rectangle covering global pixels [gx0..gx1] x [gy0..gy1] exactly. */
+const rectArea = (
+  code: string, zoom: number, gx0: number, gy0: number, gx1: number, gy1: number,
+): AdministrativeArea => ({
+  code, prefecture: "検証県", municipality: `区域${code}`,
+  geometry: {
+    type: "Polygon",
+    coordinates: [[
+      [lon(zoom, gx0), lat(zoom, gy0)], [lon(zoom, gx1 + 1), lat(zoom, gy0)],
+      [lon(zoom, gx1 + 1), lat(zoom, gy1 + 1)], [lon(zoom, gx0), lat(zoom, gy1 + 1)],
+      [lon(zoom, gx0), lat(zoom, gy0)],
+    ]],
+  },
+});
+
+function rainTile(pixels: Array<[number, number]>): Buffer {
+  const tile = new PNG({ width: 256, height: 256 });
+  tile.data.fill(0);
+  for (const [px, py] of pixels) {
+    tile.data.set([160, 210, 255, 255], (py * 256 + px) * 4);
+  }
+  return PNG.sync.write(tile);
+}
+
+function masksFor(zoom: number, tileX: number, tileY: number, areas: AdministrativeArea[]): TilePixelMasks {
+  return {
+    zoom, tileX, tileY,
+    entries: areas.map((area) => ({ code: area.code, mask: computeAreaPixelMask(zoom, tileX, tileY, area) })),
+  };
+}
+
+describe("precomputed pixel masks (Issue #220)", () => {
+  const zoom = 4, tileX = 14, tileY = 6;
+  const gx = tileX * 256, gy = tileY * 256;
+
+  it("reproduces the production matcher for every pixel of a tile (plain area)", () => {
+    const area = rectArea("a1", zoom, gx + 10, gy + 20, gx + 60, gy + 90);
+    const mask = computeAreaPixelMask(zoom, tileX, tileY, area);
+    for (let py = 0; py < 256; py++) {
+      for (let px = 0; px < 256; px++) {
+        const expected = affectedAdministrativeAreas(
+          [pixelFootprint(zoom, tileX, tileY, px, py)], [area],
+        ).length > 0;
+        expect(maskHasPixel(mask, py * 256 + px), `pixel ${px},${py}`).toBe(expected);
+      }
+    }
+  });
+
+  it("keeps hole pixels empty while the surrounding ring matches", () => {
+    const outer = rectArea("hole", zoom, gx + 30, gy + 30, gx + 90, gy + 90);
+    const holeRing: number[][] = [
+      [lon(zoom, gx + 50), lat(zoom, gy + 50)], [lon(zoom, gx + 71), lat(zoom, gy + 50)],
+      [lon(zoom, gx + 71), lat(zoom, gy + 71)], [lon(zoom, gx + 50), lat(zoom, gy + 71)],
+      [lon(zoom, gx + 50), lat(zoom, gy + 50)],
+    ];
+    (outer.geometry.coordinates as number[][][]).push(holeRing);
+    const mask = computeAreaPixelMask(zoom, tileX, tileY, outer);
+    // Center of the hole: no intersection. Ring body: intersection.
+    expect(maskHasPixel(mask, 60 * 256 + 60)).toBe(false);
+    expect(maskHasPixel(mask, 40 * 256 + 40)).toBe(true);
+    // Full-tile parity against the production matcher.
+    for (let py = 0; py < 256; py++) {
+      for (let px = 0; px < 256; px++) {
+        const expected = affectedAdministrativeAreas(
+          [pixelFootprint(zoom, tileX, tileY, px, py)], [outer],
+        ).length > 0;
+        expect(maskHasPixel(mask, py * 256 + px), `pixel ${px},${py}`).toBe(expected);
+      }
+    }
+  });
+
+  it("covers disjoint MultiPolygon islands and exact edge contact", () => {
+    const islandA = rectArea("mp", zoom, gx + 5, gy + 5, gx + 20, gy + 20);
+    const islandB = rectArea("mp", zoom, gx + 200, gy + 180, gx + 240, gy + 230);
+    const multi: AdministrativeArea = {
+      code: "mp", prefecture: "検証県", municipality: "離島町",
+      geometry: {
+        type: "MultiPolygon",
+        coordinates: [
+          (islandA.geometry.coordinates as number[][][]),
+          (islandB.geometry.coordinates as number[][][]),
+        ],
+      },
+    };
+    const mask = computeAreaPixelMask(zoom, tileX, tileY, multi);
+    expect(maskHasPixel(mask, 10 * 256 + 10)).toBe(true);
+    expect(maskHasPixel(mask, 200 * 256 + 210)).toBe(true);
+    expect(maskHasPixel(mask, 100 * 256 + 100)).toBe(false);
+    // An area ending exactly on a pixel edge touches both neighbouring
+    // pixels; the production matcher counts contact as intersection.
+    const touching = rectArea("edge", zoom, gx + 40, gy + 40, gx + 40, gy + 40);
+    const edgeMask = computeAreaPixelMask(zoom, tileX, tileY, touching);
+    expect(maskHasPixel(edgeMask, 40 * 256 + 40)).toBe(true);
+    expect(maskHasPixel(edgeMask, 40 * 256 + 39)).toBe(true);
+    expect(maskHasPixel(edgeMask, 40 * 256 + 41)).toBe(true);
+    expect(maskHasPixel(edgeMask, 39 * 256 + 40)).toBe(true);
+    expect(maskHasPixel(edgeMask, 41 * 256 + 40)).toBe(true);
+  });
+
+  it("matches the production tile matcher end to end on changing rain frames", () => {
+    const areas = [
+      rectArea("e1", zoom, gx + 10, gy + 10, gx + 80, gy + 120),
+      rectArea("e2", zoom, gx + 100, gy + 100, gx + 200, gy + 200),
+      rectArea("e3", zoom, gx + 220, gy + 20, gx + 250, gy + 60),
+    ];
+    const masks = masksFor(zoom, tileX, tileY, areas);
+    const frames: Array<Array<[number, number]>> = [
+      [],
+      [[15, 15]],
+      [[15, 15], [150, 150], [230, 30]],
+      [[90, 90], [201, 201]],
+      [[255, 255], [0, 0], [85, 125]],
+    ];
+    for (const frame of frames) {
+      const tile = rainTile(frame);
+      expect(municipalitiesForLightRainTileWithMasks(tile, zoom, tileX, tileY, masks, areas))
+        .toEqual(municipalitiesForLightRainTile(tile, zoom, tileX, tileY, areas));
+    }
+  });
+
+  it("round-trips through the binary format and rejects corrupt data", () => {
+    const area = rectArea("rt", zoom, gx + 3, gy + 3, gx + 30, gy + 30);
+    const masks = masksFor(zoom, tileX, tileY, [area]);
+    const decoded = decodeTilePixelMasks(encodeTilePixelMasks(masks));
+    expect(decoded.zoom).toBe(zoom);
+    expect(decoded.tileX).toBe(tileX);
+    expect(decoded.tileY).toBe(tileY);
+    expect(decoded.entries).toHaveLength(1);
+    expect(decoded.entries[0].code).toBe("rt");
+    expect(Buffer.from(decoded.entries[0].mask).equals(Buffer.from(masks.entries[0].mask))).toBe(true);
+    expect(decoded.entries[0].mask.length).toBe(MASK_BYTES);
+    expect(PIXELS_PER_TILE).toBe(65536);
+
+    const corrupt = Buffer.from(encodeTilePixelMasks(masks));
+    corrupt[0] = 0x58;
+    expect(() => decodeTilePixelMasks(corrupt)).toThrow("PIXEL_MASK_BAD_MAGIC");
+    const truncated = encodeTilePixelMasks(masks).subarray(0, 40);
+    expect(() => decodeTilePixelMasks(Buffer.from(truncated))).toThrow("PIXEL_MASK_TRUNCATED");
+  });
+
+  it("fast exact path agrees with the reference path on every fixture", () => {
+    const plain = rectArea("f1", zoom, gx + 10, gy + 20, gx + 60, gy + 90);
+    const holed = rectArea("f2", zoom, gx + 30, gy + 30, gx + 90, gy + 90);
+    (holed.geometry.coordinates as number[][][]).push([
+      [lon(zoom, gx + 50), lat(zoom, gy + 50)], [lon(zoom, gx + 71), lat(zoom, gy + 50)],
+      [lon(zoom, gx + 71), lat(zoom, gy + 71)], [lon(zoom, gx + 50), lat(zoom, gy + 71)],
+      [lon(zoom, gx + 50), lat(zoom, gy + 50)],
+    ]);
+    const islandA = rectArea("f3", zoom, gx + 5, gy + 5, gx + 20, gy + 20);
+    const islandB = rectArea("f3", zoom, gx + 200, gy + 180, gx + 240, gy + 230);
+    const multi: AdministrativeArea = {
+      code: "f3", prefecture: "検証県", municipality: "離島町",
+      geometry: {
+        type: "MultiPolygon",
+        coordinates: [
+          (islandA.geometry.coordinates as number[][][]),
+          (islandB.geometry.coordinates as number[][][]),
+        ],
+      },
+    };
+    const touching = rectArea("f4", zoom, gx + 40, gy + 40, gx + 40, gy + 40);
+    // Slanted, concave polygon: exercises the segment grid and the hoisted
+    // ray casting on non-axis-aligned edges.
+    const slanted: AdministrativeArea = {
+      code: "f5", prefecture: "検証県", municipality: "斜辺町",
+      geometry: {
+        type: "Polygon",
+        coordinates: [[
+          [lon(zoom, gx + 20.3), lat(zoom, gy + 100.7)],
+          [lon(zoom, gx + 120.9), lat(zoom, gy + 30.2)],
+          [lon(zoom, gx + 210.4), lat(zoom, gy + 150.6)],
+          [lon(zoom, gx + 130.5), lat(zoom, gy + 120.1)],
+          [lon(zoom, gx + 90.8), lat(zoom, gy + 190.3)],
+          [lon(zoom, gx + 20.3), lat(zoom, gy + 100.7)],
+        ]],
+      },
+    };
+    for (const area of [plain, holed, multi, touching, slanted]) {
+      const reference = computeAreaPixelMask(zoom, tileX, tileY, area);
+      const fast = computeAreaPixelMaskFast(zoom, tileX, tileY, area);
+      expect(Buffer.from(fast).equals(Buffer.from(reference)), `area ${area.code}`).toBe(true);
+    }
+  });
+
+  it("fails closed when a tile has no mask set", () => {
+    const area = rectArea("m1", zoom, gx + 3, gy + 3, gx + 30, gy + 30);
+    const tile = rainTile([[10, 10]]);
+    expect(() => municipalitiesForLightRainTileWithMasks(tile, zoom, tileX, tileY, undefined, [area]))
+      .toThrow("PIXEL_MASK_MISSING");
+    const wrongTile = masksFor(zoom, tileX + 1, tileY, [area]);
+    expect(() => municipalitiesForLightRainTileWithMasks(tile, zoom, tileX, tileY, wrongTile, [area]))
+      .toThrow("PIXEL_MASK_MISSING");
+  });
+});

```

### lib/weather/rain/lightRainPixelMasks.ts

```text
diff --git a/lib/weather/rain/lightRainPixelMasks.ts b/lib/weather/rain/lightRainPixelMasks.ts
new file mode 100644
index 000000000..3d4f51340
--- /dev/null
+++ b/lib/weather/rain/lightRainPixelMasks.ts
@@ -0,0 +1,415 @@
+/**
+ * Precomputed z10 tile x N03 administrative-area pixel correspondence masks.
+ *
+ * Independent deliverable for Issue #220. The nationwide scanner's exact
+ * matcher (`municipalitiesForLightRainTile`) spends most of its time testing
+ * rainy pixel footprints against coastline polygons, and the geometry never
+ * changes while the N03 dataset version is fixed. This module precomputes,
+ * for every pixel of a tile, whether that pixel's footprint intersects each
+ * administrative area, using the production matcher itself
+ * (`affectedAdministrativeAreas`) as the only decision function. Decisions
+ * are therefore identical by construction: no center-point approximation, no
+ * stride thinning, and boundary contact counts exactly as the production
+ * geometry code decides.
+ *
+ * Binary format (all integers little-endian):
+ *   bytes 0-3   magic "LRPM"
+ *   byte  4     format version (1)
+ *   byte  5     zoom
+ *   bytes 6-7   reserved (0)
+ *   bytes 8-11  tileX (uint32)
+ *   bytes 12-15 tileY (uint32)
+ *   bytes 16-19 entry count (uint32)
+ *   per entry:  uint16 code byte length, code bytes (UTF-8),
+ *               8192-byte pixel bitmask
+ * Bit order: pixel index p = pixelY * 256 + pixelX lives at byte p >> 3,
+ * bit p & 7 (least significant bit first). A set bit means the production
+ * matcher judges that pixel's footprint to intersect the area.
+ * Entries with an all-zero mask are never stored: an area missing from a
+ * tile file intersects no pixel of that tile.
+ */
+import {
+  affectedAdministrativeAreas,
+  type AdministrativeArea,
+  type HeavyRainPolygon,
+} from "./lightRainAdministrativeAreas";
+import { locateJmaRainPixelsAtLeast1mm } from "./lightRainProof";
+
+export const PIXEL_MASK_FORMAT_VERSION = 1;
+/** Bump when the decision semantics or footprint geometry change. */
+export const PIXEL_MASK_ALGORITHM_VERSION = 1;
+export const TILE_PIXELS = 256;
+export const PIXELS_PER_TILE = TILE_PIXELS * TILE_PIXELS;
+export const MASK_BYTES = PIXELS_PER_TILE / 8;
+
+const MAGIC = "LRPM";
+const HEADER_BYTES = 20;
+
+export interface TilePixelMaskEntry {
+  code: string;
+  mask: Uint8Array;
+}
+
+export interface TilePixelMasks {
+  zoom: number;
+  tileX: number;
+  tileY: number;
+  entries: TilePixelMaskEntry[];
+}
+
+/** Pixel footprint polygon, built with the same expressions as
+ * `municipalitiesForLightRainTile` so generated masks describe exactly the
+ * geometry the production matcher tests. */
+export function pixelFootprint(
+  zoom: number, tileX: number, tileY: number, pixelX: number, pixelY: number,
+): HeavyRainPolygon {
+  const size = TILE_PIXELS * 2 ** zoom;
+  const longitude = (x: number) => x / size * 360 - 180;
+  const latitude = (y: number) => Math.atan(Math.sinh(Math.PI - 2 * Math.PI * y / size)) * 180 / Math.PI;
+  const x = tileX * TILE_PIXELS + pixelX;
+  const y = tileY * TILE_PIXELS + pixelY;
+  const w = longitude(x), e = longitude(x + 1), n = latitude(y), s = latitude(y + 1);
+  return { coordinates: [[[w, n], [e, n], [e, s], [w, s], [w, n]]] };
+}
+
+type Bounds = [west: number, south: number, east: number, north: number];
+
+function polygonBounds(polygon: number[][][]): Bounds {
+  let west = Infinity, south = Infinity, east = -Infinity, north = -Infinity;
+  for (const ring of polygon) for (const [x, y] of ring) {
+    west = Math.min(west, x); south = Math.min(south, y);
+    east = Math.max(east, x); north = Math.max(north, y);
+  }
+  return [west, south, east, north];
+}
+
+/**
+ * Compute the full 256x256 intersection bitmask of one area over one tile by
+ * asking the production matcher about individual pixel footprints.
+ *
+ * Only pixels whose footprint bounds intersect one of the area's polygon
+ * bounds are evaluated. Every other pixel is decided "no intersection",
+ * which is exactly what the production matcher returns for it, because
+ * `affectedAdministrativeAreas` applies the same bounds test before its
+ * exact intersection test. The evaluated window is widened by one pixel on
+ * each side so floating-point inversion can never shrink it.
+ */
+export function computeAreaPixelMask(
+  zoom: number, tileX: number, tileY: number, area: AdministrativeArea,
+): Uint8Array {
+  const mask = new Uint8Array(MASK_BYTES);
+  const size = TILE_PIXELS * 2 ** zoom;
+  const polygons = area.geometry.type === "Polygon"
+    ? [area.geometry.coordinates as number[][][]]
+    : area.geometry.coordinates as number[][][][];
+  const tileWest = tileX * TILE_PIXELS, tileNorth = tileY * TILE_PIXELS;
+
+  for (const polygon of polygons) {
+    const [west, south, east, north] = polygonBounds(polygon);
+    // Global pixel window whose footprints can intersect these bounds.
+    const gx0 = Math.max(tileWest, Math.floor((west + 180) / 360 * size) - 1);
+    const gx1 = Math.min(tileWest + TILE_PIXELS - 1, Math.floor((east + 180) / 360 * size) + 1);
+    const latToGy = (lat: number) => {
+      const rad = Math.max(-85.05112878, Math.min(85.05112878, lat)) * Math.PI / 180;
+      return Math.floor((1 - Math.asinh(Math.tan(rad)) / Math.PI) / 2 * size);
+    };
+    const gy0 = Math.max(tileNorth, latToGy(north) - 1);
+    const gy1 = Math.min(tileNorth + TILE_PIXELS - 1, latToGy(south) + 1);
+    if (gx1 < gx0 || gy1 < gy0) continue;
+    for (let gy = gy0; gy <= gy1; gy++) {
+      for (let gx = gx0; gx <= gx1; gx++) {
+        const pixelX = gx - tileWest, pixelY = gy - tileNorth;
+        const index = pixelY * TILE_PIXELS + pixelX;
+        if (mask[index >> 3] & (1 << (index & 7))) continue;
+        const hit = affectedAdministrativeAreas(
+          [pixelFootprint(zoom, tileX, tileY, pixelX, pixelY)], [area],
+        ).length > 0;
+        if (hit) mask[index >> 3] |= 1 << (index & 7);
+      }
+    }
+  }
+  return mask;
+}
+
+export function maskHasPixel(mask: Uint8Array, pixelIndex: number): boolean {
+  return (mask[pixelIndex >> 3] & (1 << (pixelIndex & 7))) !== 0;
+}
+
+// --- Fast exact path --------------------------------------------------------
+// `computeAreaPixelMask` calls the production matcher once per pixel, which
+// is exact but slow on complex coastlines (a single tile can take minutes).
+// The functions below compute the identical mask with two accelerations
+// whose results are provably the same decisions, not approximations:
+//
+// 1. Segment grid: production `polygonsIntersect` first tests the footprint's
+//    4 edges against every outer-ring segment. A segment can only intersect
+//    the footprint if its bounding box overlaps the footprint's bounding box,
+//    so each segment is registered in every tile cell its bounding box
+//    overlaps (window widened by one pixel) and only those candidates run
+//    the production segment-intersection test, verbatim.
+// 2. Corner classification: production then tests whether the footprint's
+//    first vertex [west, north] lies in the area polygon with a ray-casting
+//    point-in-ring test. The footprint's first vertex is the pixel's
+//    north-west grid corner. For a fixed corner row (fixed y), every edge's
+//    ray-crossing x is a constant, so all 257x257 corner classifications of
+//    a ring are computed row by row with the identical crossing formula and
+//    floating-point operations, then combined exactly as `pointInPolygon`
+//    combines them (inside the outer ring and outside every hole ring).
+// 3. The remaining test, the area ring's first vertex inside the footprint,
+//    runs the production point-in-ring loop against the 5-point footprint
+//    ring unchanged.
+//
+// The parity script `scripts/light-rain-pixel-mask-parity.ts` verifies this
+// path against `computeAreaPixelMask` on real N03 data, pixel for pixel.
+
+const FAST_EPSILON = 1e-12;
+type Pos = [number, number];
+
+function fastCross(a: Pos, b: Pos, c: Pos): number {
+  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
+}
+
+function fastOnSegment(a: Pos, b: Pos, p: Pos): boolean {
+  if (Math.abs(fastCross(a, b, p)) > FAST_EPSILON) return false;
+  return p[0] >= Math.min(a[0], b[0]) - FAST_EPSILON &&
+    p[0] <= Math.max(a[0], b[0]) + FAST_EPSILON &&
+    p[1] >= Math.min(a[1], b[1]) - FAST_EPSILON &&
+    p[1] <= Math.max(a[1], b[1]) + FAST_EPSILON;
+}
+
+function fastSegmentsIntersect(a: Pos, b: Pos, c: Pos, d: Pos): boolean {
+  const abC = fastCross(a, b, c);
+  const abD = fastCross(a, b, d);
+  const cdA = fastCross(c, d, a);
+  const cdB = fastCross(c, d, b);
+  if (Math.abs(abC) <= FAST_EPSILON && fastOnSegment(a, b, c)) return true;
+  if (Math.abs(abD) <= FAST_EPSILON && fastOnSegment(a, b, d)) return true;
+  if (Math.abs(cdA) <= FAST_EPSILON && fastOnSegment(c, d, a)) return true;
+  if (Math.abs(cdB) <= FAST_EPSILON && fastOnSegment(c, d, b)) return true;
+  return (abC > FAST_EPSILON) !== (abD > FAST_EPSILON) &&
+    (cdA > FAST_EPSILON) !== (cdB > FAST_EPSILON);
+}
+
+function fastPointInRing([x, y]: Pos, ring: number[][]): boolean {
+  let inside = false;
+  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
+    const [xi, yi] = ring[i];
+    const [xj, yj] = ring[j];
+    const crosses = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
+    if (crosses) inside = !inside;
+  }
+  return inside;
+}
+
+const CORNERS = TILE_PIXELS + 1;
+
+/** Classify every tile grid corner against one ring with the production
+ * ray-casting predicate, hoisting each edge's crossing x per corner row. */
+function classifyRingCorners(
+  ring: number[][], cornerLons: Float64Array, cornerLats: Float64Array,
+): Uint8Array {
+  const result = new Uint8Array(CORNERS * CORNERS);
+  const crossings: number[] = [];
+  for (let cy = 0; cy < CORNERS; cy++) {
+    const y = cornerLats[cy];
+    crossings.length = 0;
+    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
+      const [xi, yi] = ring[i];
+      const [xj, yj] = ring[j];
+      if (yi > y !== yj > y) {
+        crossings.push(((xj - xi) * (y - yi)) / (yj - yi) + xi);
+      }
+    }
+    if (!crossings.length) continue;
+    crossings.sort((a, b) => a - b);
+    // Sweep corners from east to west: inside iff an odd number of
+    // crossings have crossing-x greater than the corner's x.
+    let remaining = crossings.length;
+    let inside = false;
+    for (let cx = CORNERS - 1; cx >= 0; cx--) {
+      const x = cornerLons[cx];
+      while (remaining > 0 && crossings[remaining - 1] > x) {
+        inside = !inside;
+        remaining--;
+      }
+      if (inside) result[cy * CORNERS + cx] = 1;
+    }
+  }
+  return result;
+}
+
+export function computeAreaPixelMaskFast(
+  zoom: number, tileX: number, tileY: number, area: AdministrativeArea,
+): Uint8Array {
+  const mask = new Uint8Array(MASK_BYTES);
+  const size = TILE_PIXELS * 2 ** zoom;
+  const longitude = (x: number) => x / size * 360 - 180;
+  const latitude = (y: number) => Math.atan(Math.sinh(Math.PI - 2 * Math.PI * y / size)) * 180 / Math.PI;
+  const tileWest = tileX * TILE_PIXELS, tileNorth = tileY * TILE_PIXELS;
+  const cornerLons = new Float64Array(CORNERS);
+  const cornerLats = new Float64Array(CORNERS);
+  for (let i = 0; i < CORNERS; i++) {
+    cornerLons[i] = longitude(tileWest + i);
+    cornerLats[i] = latitude(tileNorth + i);
+  }
+  const latToGy = (lat: number) => {
+    const rad = Math.max(-85.05112878, Math.min(85.05112878, lat)) * Math.PI / 180;
+    return Math.floor((1 - Math.asinh(Math.tan(rad)) / Math.PI) / 2 * size);
+  };
+  const polygons = area.geometry.type === "Polygon"
+    ? [area.geometry.coordinates as number[][][]]
+    : area.geometry.coordinates as number[][][][];
+
+  for (const polygon of polygons) {
+    const outer = polygon[0];
+    if (!outer || outer.length === 0) continue;
+    const [west, south, east, north] = polygonBounds(polygon);
+    const gx0 = Math.max(tileWest, Math.floor((west + 180) / 360 * size) - 1);
+    const gx1 = Math.min(tileWest + TILE_PIXELS - 1, Math.floor((east + 180) / 360 * size) + 1);
+    const gy0 = Math.max(tileNorth, latToGy(north) - 1);
+    const gy1 = Math.min(tileNorth + TILE_PIXELS - 1, latToGy(south) + 1);
+    if (gx1 < gx0 || gy1 < gy0) continue;
+
+    // Corner classification for pointInPolygon(footprint NW corner, polygon).
+    const inPoly = classifyRingCorners(outer, cornerLons, cornerLats);
+    for (const hole of polygon.slice(1)) {
+      const inHole = classifyRingCorners(hole, cornerLons, cornerLats);
+      for (let i = 0; i < inPoly.length; i++) if (inHole[i]) inPoly[i] = 0;
+    }
+
+    // Segment grid over tile cells (outer ring only, as in production).
+    const segAx: number[] = [], segAy: number[] = [], segBx: number[] = [], segBy: number[] = [];
+    const grid = new Map<number, number[]>();
+    for (let k = 1; k < outer.length; k++) {
+      const a = outer[k - 1], b = outer[k];
+      const segIndex = segAx.length;
+      segAx.push(a[0]); segAy.push(a[1]); segBx.push(b[0]); segBy.push(b[1]);
+      const sx0 = Math.max(tileWest, Math.floor((Math.min(a[0], b[0]) + 180) / 360 * size) - 1);
+      const sx1 = Math.min(tileWest + TILE_PIXELS - 1, Math.floor((Math.max(a[0], b[0]) + 180) / 360 * size) + 1);
+      const sy0 = Math.max(tileNorth, latToGy(Math.max(a[1], b[1])) - 1);
+      const sy1 = Math.min(tileNorth + TILE_PIXELS - 1, latToGy(Math.min(a[1], b[1])) + 1);
+      for (let gy = sy0; gy <= sy1; gy++) {
+        for (let gx = sx0; gx <= sx1; gx++) {
+          const cell = (gy - tileNorth) * TILE_PIXELS + (gx - tileWest);
+          const list = grid.get(cell);
+          if (list) list.push(segIndex); else grid.set(cell, [segIndex]);
+        }
+      }
+    }
+
+    const areaVertex = outer[0] as Pos;
+    for (let gy = gy0; gy <= gy1; gy++) {
+      for (let gx = gx0; gx <= gx1; gx++) {
+        const pixelX = gx - tileWest, pixelY = gy - tileNorth;
+        const index = pixelY * TILE_PIXELS + pixelX;
+        if (mask[index >> 3] & (1 << (index & 7))) continue;
+        const w = longitude(gx), e = longitude(gx + 1);
+        const n = latitude(gy), s = latitude(gy + 1);
+        let hit = false;
+        const candidates = grid.get(index);
+        if (candidates) {
+          const f: Pos[] = [[w, n], [e, n], [e, s], [w, s], [w, n]];
+          outer: for (const segIndex of candidates) {
+            const c: Pos = [segAx[segIndex], segAy[segIndex]];
+            const d: Pos = [segBx[segIndex], segBy[segIndex]];
+            for (let k = 1; k < f.length; k++) {
+              if (fastSegmentsIntersect(f[k - 1], f[k], c, d)) { hit = true; break outer; }
+            }
+          }
+        }
+        if (!hit && inPoly[pixelY * CORNERS + pixelX]) hit = true;
+        if (!hit && fastPointInRing(areaVertex, [[w, n], [e, n], [e, s], [w, s], [w, n]])) hit = true;
+        if (hit) mask[index >> 3] |= 1 << (index & 7);
+      }
+    }
+  }
+  return mask;
+}
+
+export function encodeTilePixelMasks(tile: TilePixelMasks): Buffer {
+  const entries = tile.entries.filter((entry) => entry.mask.some((byte) => byte !== 0));
+  let total = HEADER_BYTES;
+  const codeBytes = entries.map((entry) => Buffer.from(entry.code, "utf8"));
+  for (const bytes of codeBytes) total += 2 + bytes.length + MASK_BYTES;
+  const out = Buffer.alloc(total);
+  out.write(MAGIC, 0, "ascii");
+  out.writeUInt8(PIXEL_MASK_FORMAT_VERSION, 4);
+  out.writeUInt8(tile.zoom, 5);
+  out.writeUInt16LE(0, 6);
+  out.writeUInt32LE(tile.tileX, 8);
+  out.writeUInt32LE(tile.tileY, 12);
+  out.writeUInt32LE(entries.length, 16);
+  let offset = HEADER_BYTES;
+  entries.forEach((entry, i) => {
+    out.writeUInt16LE(codeBytes[i].length, offset);
+    offset += 2;
+    codeBytes[i].copy(out, offset);
+    offset += codeBytes[i].length;
+    out.set(entry.mask, offset);
+    offset += MASK_BYTES;
+  });
+  return out;
+}
+
+/** Strict decoder. Any inconsistency throws, so a corrupt or stale artifact
+ * fails closed instead of silently producing wrong municipalities. */
+export function decodeTilePixelMasks(buffer: Buffer): TilePixelMasks {
+  if (buffer.length < HEADER_BYTES || buffer.toString("ascii", 0, 4) !== MAGIC) {
+    throw new Error("PIXEL_MASK_BAD_MAGIC");
+  }
+  if (buffer.readUInt8(4) !== PIXEL_MASK_FORMAT_VERSION) {
+    throw new Error("PIXEL_MASK_UNSUPPORTED_FORMAT_VERSION");
+  }
+  const zoom = buffer.readUInt8(5);
+  const tileX = buffer.readUInt32LE(8);
+  const tileY = buffer.readUInt32LE(12);
+  const count = buffer.readUInt32LE(16);
+  const entries: TilePixelMaskEntry[] = [];
+  let offset = HEADER_BYTES;
+  for (let i = 0; i < count; i++) {
+    if (offset + 2 > buffer.length) throw new Error("PIXEL_MASK_TRUNCATED");
+    const codeLength = buffer.readUInt16LE(offset);
+    offset += 2;
+    if (offset + codeLength + MASK_BYTES > buffer.length) throw new Error("PIXEL_MASK_TRUNCATED");
+    const code = buffer.toString("utf8", offset, offset + codeLength);
+    offset += codeLength;
+    const mask = new Uint8Array(MASK_BYTES);
+    mask.set(buffer.subarray(offset, offset + MASK_BYTES));
+    offset += MASK_BYTES;
+    entries.push({ code, mask });
+  }
+  if (offset !== buffer.length) throw new Error("PIXEL_MASK_TRAILING_BYTES");
+  return { zoom, tileX, tileY, entries };
+}
+
+/**
+ * Drop-in counterpart of `municipalitiesForLightRainTile` driven by
+ * precomputed masks. Rain pixel extraction is shared with the production
+ * matcher, and the result order follows the `areas` argument exactly.
+ * Throws when no mask set is supplied for the tile, so the caller decides
+ * the fallback (the exact matcher) instead of receiving a silent empty
+ * result for a tile the artifact does not cover.
+ */
+export function municipalitiesForLightRainTileWithMasks(
+  tile: Buffer, zoom: number, tileX: number, tileY: number,
+  tile
```

### lib/weather/rain/lightRainProof.live.test.ts

```text
diff --git a/lib/weather/rain/lightRainProof.live.test.ts b/lib/weather/rain/lightRainProof.live.test.ts
new file mode 100644
index 000000000..7fde96f0d
--- /dev/null
+++ b/lib/weather/rain/lightRainProof.live.test.ts
@@ -0,0 +1,35 @@
+import { describe, expect, it } from "vitest";
+import { fetchForecastTargetTimes } from "../providers/jma/targetTimes";
+import { buildJmaRainTileUrl } from "../providers/jma/tileUrl";
+import { scanJmaTileAtLeast1mm } from "./lightRainProof";
+
+/** Opt-in network proof only. CI and production never contact JMA through this test. */
+const live = process.env.RUN_JMA_LIGHT_RAIN_LIVE === "1";
+const tiles = [[13, 5], [14, 5], [13, 6], [14, 6], [13, 7], [14, 7]] as const;
+const toMillis = (value: string) => Date.UTC(
+  +value.slice(0, 4), +value.slice(4, 6) - 1, +value.slice(6, 8),
+  +value.slice(8, 10), +value.slice(10, 12),
+);
+
+describe.skipIf(!live)("real JMA 1mm/h six-frame read-only proof", () => {
+  it("scans six fresh five-minute forecasts without skipped or unknown pixels", async () => {
+    const now = Date.now();
+    const frames = (await fetchForecastTargetTimes())
+      .filter(f => toMillis(f.validtime) > now && toMillis(f.validtime) <= now + 30 * 60_000)
+      .slice(0, 6);
+    expect(frames).toHaveLength(6);
+    const results = [];
+    for (const frame of frames) {
+      const perTile = await Promise.all(tiles.map(async ([x, y]) => {
+        const response = await fetch(buildJmaRainTileUrl(frame, 4, x, y), { cache: "no-store" });
+        expect(response.ok, `missing JMA tile ${frame.validtime} ${x}/${y}`).toBe(true);
+        const scan = scanJmaTileAtLeast1mm(Buffer.from(await response.arrayBuffer()));
+        expect(scan.unknownPixels, `unknown JMA colors ${frame.validtime} ${x}/${y}`).toBe(0);
+        expect(scan.sampledPixels).toBe(256 * 256);
+        return { x, y, rainPixels: scan.rainPixels };
+      }));
+      results.push({ validtime: frame.validtime, perTile });
+    }
+    console.info("READ_ONLY_JMA_1MM_PROOF", JSON.stringify({ checkedAt: new Date().toISOString(), results }));
+  }, 120_000);
+});

```

### lib/weather/rain/lightRainProof.test.ts

```text
diff --git a/lib/weather/rain/lightRainProof.test.ts b/lib/weather/rain/lightRainProof.test.ts
new file mode 100644
index 000000000..6a64dab8a
--- /dev/null
+++ b/lib/weather/rain/lightRainProof.test.ts
@@ -0,0 +1,51 @@
+import { describe, expect, it } from "vitest";
+import { PNG } from "pngjs";
+import { scanJmaTileAtLeast1mm, locateJmaRainPixelsAtLeast1mm } from "./lightRainProof";
+
+function pngWithPixels(colors: Array<[number, number, number, number]>): Buffer {
+  const png = new PNG({ width: colors.length, height: 1 });
+  colors.forEach((color, index) => color.forEach((channel, offset) => {
+    png.data[index * 4 + offset] = channel;
+  }));
+  return PNG.sync.write(png);
+}
+
+describe("isolated 1mm JMA rain proof", () => {
+  it("counts verified 1mm rain, excludes sub-1mm, and preserves unknown", () => {
+    const tile = pngWithPixels([
+      [160, 210, 255, 255], // verified 1-5mm
+      [242, 242, 255, 255], // verified below 1mm
+      [255, 153, 0, 255], // verified 30-50mm
+      [1, 2, 3, 255], // unrecognized, not dry
+      [0, 0, 0, 0], // dry
+    ]);
+    expect(scanJmaTileAtLeast1mm(tile)).toEqual({
+      rainPixels: 2, belowOnePixels: 1, unknownPixels: 1, sampledPixels: 5,
+    });
+  });
+  it("does not skip odd-position rain pixels", () => {
+    const tile = pngWithPixels([[0,0,0,0], [160,210,255,255], [0,0,0,0]]);
+    expect(scanJmaTileAtLeast1mm(tile).rainPixels).toBe(1);
+  });
+});
+
+
+describe("1mm geographic pixel locator", () => {
+  it("keeps each rainy pixel and yields bounded geographic coordinates", () => {
+    const tile = new PNG({ width: 256, height: 256 });
+    tile.data.fill(0);
+    for (const [x, y] of [[1, 1], [255, 255]]) {
+      const i = (y * 256 + x) * 4;
+      tile.data.set([160, 210, 255, 255], i);
+    }
+    const points = locateJmaRainPixelsAtLeast1mm(PNG.sync.write(tile), 4, 14, 6);
+    expect(points.map(p => [p.pixelX, p.pixelY])).toEqual([[1, 1], [255, 255]]);
+    expect(points.every(p => Number.isFinite(p.latitude) && Number.isFinite(p.longitude))).toBe(true);
+  });
+  it("fails closed on unknown colors", () => {
+    const tile = new PNG({ width: 256, height: 256 });
+    tile.data.fill(0);
+    tile.data.set([1, 2, 3, 255], 0);
+    expect(() => locateJmaRainPixelsAtLeast1mm(PNG.sync.write(tile), 4, 14, 6)).toThrow("Unrecognized JMA pixel");
+  });
+});

```

### lib/weather/rain/lightRainProof.ts

```text
diff --git a/lib/weather/rain/lightRainProof.ts b/lib/weather/rain/lightRainProof.ts
new file mode 100644
index 000000000..db295f420
--- /dev/null
+++ b/lib/weather/rain/lightRainProof.ts
@@ -0,0 +1,56 @@
+import { PNG } from "pngjs";
+import { classifyRainPixel } from "../providers/jma/classifyPixel";
+import type { RainIntensityClass } from "../types";
+
+/** Isolated read-only proof: no changes to production >=30mm/h alerts. */
+const AT_LEAST_1: ReadonlySet<RainIntensityClass> = new Set([
+  "1_TO_5", "5_TO_10", "10_TO_20", "20_TO_30",
+  "30_TO_50", "50_TO_80", "GTE_80",
+]);
+
+export type LightRainScanResult = {
+  rainPixels: number;
+  belowOnePixels: number;
+  unknownPixels: number;
+  sampledPixels: number;
+};
+
+/** Full-pixel scan: never use stride=2; unknown pixels are not dry. */
+export function scanJmaTileAtLeast1mm(buffer: Buffer): LightRainScanResult {
+  const png = PNG.sync.read(buffer);
+  const result: LightRainScanResult = {
+    rainPixels: 0, belowOnePixels: 0, unknownPixels: 0, sampledPixels: 0,
+  };
+  for (let i = 0; i < png.data.length; i += 4) {
+    result.sampledPixels++;
+    const classified = classifyRainPixel({
+      r: png.data[i], g: png.data[i + 1], b: png.data[i + 2], a: png.data[i + 3],
+    });
+    if (classified.intensityClass && AT_LEAST_1.has(classified.intensityClass)) result.rainPixels++;
+    else if (classified.intensityClass === "LT_1") result.belowOnePixels++;
+    else if (classified.status === "UNKNOWN_PIXEL") result.unknownPixels++;
+  }
+  return result;
+}
+
+/** Exact rainy pixel coordinates for downstream z10/N03 footprint matching.
+ * Keep every pixel; no stride or center-point-only municipality guess.
+ */
+export function locateJmaRainPixelsAtLeast1mm(buffer: Buffer, zoom: number, tileX: number, tileY: number): Array<{ pixelX: number; pixelY: number; longitude: number; latitude: number }> {
+  const png = PNG.sync.read(buffer);
+  if (png.width !== 256 || png.height !== 256) throw new Error("Unexpected JMA tile dimensions");
+  const points = [];
+  const size = 256 * 2 ** zoom;
+  for (let py = 0; py < png.height; py++) for (let px = 0; px < png.width; px++) {
+    const i = (py * png.width + px) * 4;
+    const result = classifyRainPixel({ r: png.data[i], g: png.data[i + 1], b: png.data[i + 2], a: png.data[i + 3] });
+    if (result.status === "UNKNOWN_PIXEL") throw new Error("Unrecognized JMA pixel");
+    if (!result.intensityClass || !AT_LEAST_1.has(result.intensityClass)) continue;
+    const worldX = tileX * 256 + px + 0.5;
+    const worldY = tileY * 256 + py + 0.5;
+    const n = Math.PI - 2 * Math.PI * worldY / size;
+    points.push({ pixelX: px, pixelY: py, longitude: worldX / size * 360 - 180,
+      latitude: Math.atan(Math.sinh(n)) * 180 / Math.PI });
+  }
+  return points;
+}

```

### lib/weather/rain/nationalForecastBluesky.test.ts

```text
diff --git a/lib/weather/rain/nationalForecastBluesky.test.ts b/lib/weather/rain/nationalForecastBluesky.test.ts
new file mode 100644
index 000000000..48aef6ad5
--- /dev/null
+++ b/lib/weather/rain/nationalForecastBluesky.test.ts
@@ -0,0 +1,98 @@
+import { describe, expect, it } from "vitest";
+import { buildForecastPostCandidates, significantForecastChanges, planForecastPublication, prepareClaimedForecastPublication, type ForecastPublicationStore } from "./nationalForecastBluesky";
+import type { NationalForecastSnapshot } from "./nationalForecastSnapshot";
+const snapshot = (areas: Array<{code:string;minimumMmPerHour:30|50|80}>): NationalForecastSnapshot => ({
+ source:"JMA",n03Version:"20260101",basetime:"20261112120000",
+ frames:[{validTime:"20261112120500",municipalities:areas.map(a=>({...a,prefecture:"東京都",municipality:a.code==="13108"?"江東区":"中央区"}))}]
+});
+describe("national forecast Bluesky candidate",()=>{
+ it("uses the same municipality labels and intensity as the top forecast",()=>{
+  const rows=buildForecastPostCandidates(snapshot([{code:"13108",minimumMmPerHour:50}]));
+  expect(rows[0].text).toContain("東京都 江東区");
+  expect(rows[0].text).toContain("50mm");
+ });
+ it("does not announce identical or weaker forecasts",()=>{
+  const old=snapshot([{code:"13108",minimumMmPerHour:50}]);
+  expect(significantForecastChanges(old,old)).toEqual([]);
+  expect(significantForecastChanges(snapshot([{code:"13108",minimumMmPerHour:30}]),old)).toEqual([]);
+ });
+ it("announces new areas and stronger rainfall",()=>{
+  const old=snapshot([{code:"13108",minimumMmPerHour:30}]);
+  expect(significantForecastChanges(snapshot([{code:"13108",minimumMmPerHour:80},{code:"13102",minimumMmPerHour:50}]),old)).toHaveLength(2);
+ });
+ it("requires a previous valid snapshot rather than treating startup as an alert",()=>{
+  expect(significantForecastChanges(snapshot([{code:"13108",minimumMmPerHour:80}]),null)).toEqual([]);
+ });
+ it("produces stable dedupe keys",()=>{
+  const a=snapshot([{code:"13108",minimumMmPerHour:50}]);
+  expect(buildForecastPostCandidates(a)[0].key).toBe(buildForecastPostCandidates(a)[0].key);
+ });
+ it("chooses the strongest forecast within a municipality across the rolling 30 minutes",()=>{
+  const data=snapshot([{code:"13108",minimumMmPerHour:30}]);
+  data.frames.push({validTime:"20261112121000",municipalities:[{code:"13108",prefecture:"東京都",municipality:"江東区",minimumMmPerHour:50}]});
+  const rows=buildForecastPostCandidates(data);
+  expect(rows).toHaveLength(1);
+  expect(rows[0].intensity).toBe(50);
+  expect(rows[0].validTime).toBe("20261112121000");
+ });
+ it("does not repost when only the forecast time rolls forward by five minutes",()=>{
+  const previous=snapshot([{code:"13108",minimumMmPerHour:50}]);
+  const current=snapshot([{code:"13108",minimumMmPerHour:50}]);
+  current.basetime="20261112120500";
+  current.frames[0].validTime="20261112121000";
+  expect(significantForecastChanges(current,previous)).toEqual([]);
+ });
+ it("announces a municipality when rain returns after falling below threshold",()=>{
+  const clear=snapshot([]);
+  const returned=snapshot([{code:"13108",minimumMmPerHour:50}]);
+  expect(significantForecastChanges(returned,clear)).toHaveLength(1);
+ });
+
+ it("does not process a repeated or out-of-order baseline",()=>{
+  const previous=snapshot([{code:"13108",minimumMmPerHour:30}]);
+  const repeated=snapshot([{code:"13108",minimumMmPerHour:80}]);
+  expect(planForecastPublication(repeated,previous)).toBeNull();
+  repeated.basetime="20261112115500";
+  expect(planForecastPublication(repeated,previous)).toBeNull();
+ });
+ it("advances a newer baseline even when there is no meaningful change",()=>{
+  const previous=snapshot([{code:"13108",minimumMmPerHour:50}]);
+  const current=snapshot([{code:"13108",minimumMmPerHour:50}]);
+  current.basetime="20261112120500";
+  current.frames[0].validTime="20261112121000";
+  const plan=planForecastPublication(current,previous);
+  expect(plan?.candidates).toEqual([]);
+  expect(plan?.nextSnapshot).toBe(current);
+ });
+
+ it("requires an atomic claim before preparing a publication",async()=>{
+  let claimed=false;
+  const current=snapshot([{code:"13108",minimumMmPerHour:50}]);
+  const store:ForecastPublicationStore={
+   claim:async()=>{if(claimed)return false;claimed=true;return true;},
+   getPrevious:async()=>null,
+   complete:async()=>{},
+   release:async()=>{claimed=false;},
+  };
+  const [first,second]=await Promise.all([
+   prepareClaimedForecastPublication(current,store),
+   prepareClaimedForecastPublication(current,store),
+  ]);
+  expect([first,second].filter(Boolean)).toHaveLength(1);
+  expect(first?.plan.candidates).toEqual([]);
+  await first?.release();
+ });
+ it("releases a claim if loading the previous baseline fails",async()=>{
+  const current=snapshot([]);
+  let released=false;
+  const store:ForecastPublicationStore={
+   claim:async()=>true,
+   getPrevious:async()=>{throw new Error("storage unavailable");},
+   complete:async()=>{},
+   release:async()=>{released=true;},
+  };
+  await expect(prepareClaimedForecastPublication(current,store)).rejects.toThrow("storage unavailable");
+  expect(released).toBe(true);
+ });
+
+});

```

### lib/weather/rain/nationalForecastBluesky.ts

```text
diff --git a/lib/weather/rain/nationalForecastBluesky.ts b/lib/weather/rain/nationalForecastBluesky.ts
new file mode 100644
index 000000000..0be678b2b
--- /dev/null
+++ b/lib/weather/rain/nationalForecastBluesky.ts
@@ -0,0 +1,107 @@
+import { createHash } from "node:crypto";
+import { forecastTime, type NationalForecastSnapshot } from "./nationalForecastSnapshot";
+
+export type ForecastPostCandidate<Strength extends number = 30 | 50 | 80> = {
+  key: string;
+  text: string;
+  municipalityCode: string;
+  validTime: string;
+  intensity: Strength;
+};
+type ForecastArea<Strength extends number> = Omit<
+  NationalForecastSnapshot["frames"][number]["municipalities"][number], "minimumMmPerHour"
+> & { minimumMmPerHour: Strength };
+type ForecastInput<Strength extends number> = Omit<NationalForecastSnapshot, "frames"> & {
+  frames: { validTime: string; municipalities: ForecastArea<Strength>[] }[];
+};
+
+/** Shared validated snapshot is the only source; never fetch JMA separately. */
+export function buildForecastPostCandidates<Strength extends 1 | 30 | 50 | 80>(
+  snapshot: ForecastInput<Strength>,
+): ForecastPostCandidate<Strength>[] {
+  const strongest = new Map<string, { area: ForecastArea<Strength>; validTime: string }>();
+  for (const frame of snapshot.frames) for (const area of frame.municipalities) {
+    const old = strongest.get(area.code);
+    if (!old || area.minimumMmPerHour > old.area.minimumMmPerHour ||
+      (area.minimumMmPerHour === old.area.minimumMmPerHour && forecastTime(frame.validTime) < forecastTime(old.validTime))) {
+      strongest.set(area.code, { area, validTime: frame.validTime });
+    }
+  }
+  return [...strongest.values()].sort((a, b) =>
+    b.area.minimumMmPerHour - a.area.minimumMmPerHour ||
+    forecastTime(a.validTime) - forecastTime(b.validTime) ||
+    a.area.code.localeCompare(b.area.code)
+  ).map(({ area, validTime }) => {
+    const title = area.minimumMmPerHour === 1 ? "全国降雨予報" : "全国大雨予報";
+    const tags = area.minimumMmPerHour === 1 ? "#アメふる" : "#大雨 #アメふる";
+    const text = `【アメふる ${title}】\n${area.prefecture} ${area.municipality}\n${new Intl.DateTimeFormat("ja-JP", {timeZone:"Asia/Tokyo",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(forecastTime(validTime))}ごろ、1時間に${area.minimumMmPerHour}mm以上の雨の予報\n${tags}`;
+    const key = createHash("sha256").update(JSON.stringify([snapshot.n03Version, area.code, validTime, area.minimumMmPerHour])).digest("hex");
+    return { key, text, municipalityCode: area.code, validTime, intensity: area.minimumMmPerHour };
+  });
+}
+
+/** Compare meaningful increases against a prior *valid* published snapshot. */
+export function significantForecastChanges(current: NationalForecastSnapshot, previous: NationalForecastSnapshot | null): ForecastPostCandidate[] {
+  const oldMax = new Map<string, number>();
+  if (previous) for (const frame of previous.frames) for (const area of frame.municipalities)
+    oldMax.set(area.code, Math.max(oldMax.get(area.code) ?? 0, area.minimumMmPerHour));
+  return buildForecastPostCandidates(current).filter(row =>
+    previous !== null && row.intensity > (oldMax.get(row.municipalityCode) ?? 0));
+}
+
+/** A dry-run decision only: callers must persist a successful publish atomically before any live delivery. */
+export type ForecastPublishPlan = {
+  candidates: ForecastPostCandidate[];
+  nextSnapshot: NationalForecastSnapshot;
+};
+
+/** Never interpret a repeated or older baseline as a new forecast. */
+export function planForecastPublication(
+  current: NationalForecastSnapshot,
+  previous: NationalForecastSnapshot | null,
+): ForecastPublishPlan | null {
+  if (previous && forecastTime(current.basetime) <= forecastTime(previous.basetime)) return null;
+  return {
+    candidates: significantForecastChanges(current, previous),
+    nextSnapshot: current,
+  };
+}
+
+/** Storage adapter contract. claim() must be atomic across all workers and processes. */
+export interface ForecastPublicationStore {
+  /** Returns false when this forecast has already been claimed or processed. */
+  claim(basetime: string): Promise<boolean>;
+  /** Persist the validated baseline before allowing a later run to compare against it. */
+  getPrevious(): Promise<NationalForecastSnapshot | null>;
+  /** Complete a claim after all publication candidates are durably handled. */
+  complete(basetime: string, snapshot: NationalForecastSnapshot): Promise<void>;
+  /** Release only an uncompleted claim; retry policy belongs to the durable adapter. */
+  release(basetime: string): Promise<void>;
+}
+
+/**
+ * Prepare a single baseline under an atomic storage claim. No network posting occurs here.
+ * The caller must durably record individual delivery outcomes before calling complete().
+ */
+export async function prepareClaimedForecastPublication(
+  current: NationalForecastSnapshot,
+  store: ForecastPublicationStore,
+): Promise<{ plan: ForecastPublishPlan; complete: () => Promise<void>; release: () => Promise<void> } | null> {
+  if (!(await store.claim(current.basetime))) return null;
+  try {
+    const previous = await store.getPrevious();
+    const plan = planForecastPublication(current, previous);
+    if (!plan) {
+      await store.release(current.basetime);
+      return null;
+    }
+    return {
+      plan,
+      complete: () => store.complete(current.basetime, current),
+      release: () => store.release(current.basetime),
+    };
+  } catch (error) {
+    await store.release(current.basetime);
+    throw error;
+  }
+}

```

### scripts/light-rain-bluesky-dry-run.ts

```text
diff --git a/scripts/light-rain-bluesky-dry-run.ts b/scripts/light-rain-bluesky-dry-run.ts
new file mode 100644
index 000000000..81d5d34e8
--- /dev/null
+++ b/scripts/light-rain-bluesky-dry-run.ts
@@ -0,0 +1,66 @@
+/** Format one representative future municipality from the complete z10 proof. */
+import { createHash } from "node:crypto";
+import { readFileSync } from "node:fs";
+import { buildForecastPostCandidates } from "../lib/weather/rain/nationalForecastBluesky";
+import { deliverLightRainPost, lightRainRecordKey } from "../lib/weather/rain/lightRainBlueskyDelivery";
+import { forecastTime } from "../lib/weather/rain/nationalForecastSnapshot";
+
+type Proof = {
+  mode: string;
+  basetime: string;
+  prefectures: number;
+  thresholdMmPerHour: number;
+  frames: {
+    validtime: string;
+    z10Municipalities: number;
+    municipalities: { code: string; prefecture: string; municipality: string }[];
+  }[];
+};
+
+const filename = process.argv[2];
+if (!filename) throw new Error("Usage: tsx scripts/light-rain-bluesky-dry-run.ts <z10-proof.json>");
+const proof = JSON.parse(readFileSync(filename, "utf8")) as Proof;
+const base = forecastTime(proof.basetime);
+const now = Date.now();
+if (proof.mode !== "READ_ONLY_Z10_REAL_JMA_N03" || proof.prefectures !== 47 ||
+  proof.thresholdMmPerHour !== 1 || !Number.isFinite(base) || base > now || now - base >= 600_000 ||
+  proof.frames.length !== 6 || proof.frames.some((frame, i) =>
+    forecastTime(frame.validtime) !== base + (i + 1) * 300_000 ||
+    frame.z10Municipalities !== frame.municipalities.length ||
+    new Set(frame.municipalities.map(area => area.code)).size !== frame.municipalities.length ||
+    frame.municipalities.some(area => !/^\d{5}$/.test(area.code) || !area.prefecture || !area.municipality))) {
+  throw new Error("Incomplete or stale z10 forecast. Publication candidate refused.");
+}
+
+const candidates = buildForecastPostCandidates({
+  source: "JMA",
+  n03Version: "20260101",
+  basetime: proof.basetime,
+  frames: proof.frames.filter(frame => forecastTime(frame.validtime) > now).map(frame => ({
+    validTime: frame.validtime,
+    municipalities: frame.municipalities.map(area => ({ ...area, minimumMmPerHour: 1 as const })),
+  })),
+});
+const candidate = candidates[0] ?? null;
+const digest = candidate && createHash("sha256")
+  .update(JSON.stringify([proof.basetime, candidate.key, candidate.text]))
+  .digest("hex");
+console.log(JSON.stringify({ mode: "DRY_RUN", basetime: proof.basetime, candidate, digest }));
+
+const issue219Once = process.argv[3] === "--publish-issue-219-once";
+if (process.argv[3] === "--publish" || issue219Once) {
+  const { BLUESKY_HANDLE, BLUESKY_DID, BLUESKY_APP_PASSWORD, BLUESKY_APPROVED_CANDIDATE } = process.env;
+  if (!candidate || digest !== BLUESKY_APPROVED_CANDIDATE ||
+    !BLUESKY_HANDLE || !BLUESKY_DID || !BLUESKY_APP_PASSWORD) {
+    throw new Error("Exact dry-run candidate and configured Bluesky account are required");
+  }
+  // Reserve one stable TID for this authorization, even when a rerun uses a different forecast.
+  const recordKey = lightRainRecordKey(issue219Once ? Date.UTC(2026, 10, 12, 22, 20) : base);
+  deliverLightRainPost(
+    { handle: BLUESKY_HANDLE, did: BLUESKY_DID, appPassword: BLUESKY_APP_PASSWORD },
+    { text: candidate.text, key: recordKey, validUntil: forecastTime(candidate.validTime) },
+  ).then(url => console.log(JSON.stringify({ mode: "PUBLISHED", url, basetime: proof.basetime, candidate }))).catch(error => {
+    console.error(error instanceof Error ? error.message : "Bluesky delivery failed");
+    process.exitCode = 1;
+  });
+}

```

### scripts/light-rain-jma-n03-live-proof.ts

```text
diff --git a/scripts/light-rain-jma-n03-live-proof.ts b/scripts/light-rain-jma-n03-live-proof.ts
new file mode 100644
index 000000000..fdc79e14e
--- /dev/null
+++ b/scripts/light-rain-jma-n03-live-proof.ts
@@ -0,0 +1,73 @@
+/** Read-only real JMA forecast + official 2026 prefecture N03 municipality proof.
+ * Coarse z4 tiles are a sampling proof, NOT nationwide coverage or final z10 accuracy.
+ * No production Storage, notifications, or Bluesky calls.
+ */
+import { readFileSync } from "node:fs";
+import { fetchForecastTargetTimes } from "../lib/weather/providers/jma/targetTimes";
+import { buildJmaRainTileUrl } from "../lib/weather/providers/jma/tileUrl";
+import { locateJmaRainPixelsAtLeast1mm, scanJmaTileAtLeast1mm } from "../lib/weather/rain/lightRainProof";
+import { municipalitiesForLightRainTile } from "../lib/weather/rain/lightRainMunicipalities";
+import { parseOfficialN03ForLightRain, type N03FeatureCollection } from "../lib/weather/rain/lightRainOfficialN03";
+
+const file = process.argv[2];
+const targetPrefecture = process.argv[3] ?? "東京都";
+if (!file) throw new Error("Usage: npx tsx scripts/light-rain-jma-n03-live-proof.ts <official N03 GeoJSON> [prefecture]");
+const collection = JSON.parse(readFileSync(file, "utf8")) as N03FeatureCollection;
+const areas = parseOfficialN03ForLightRain(collection).filter(a => a.prefecture === targetPrefecture);
+if (!areas.length) throw new Error("Official N03 missing administrative areas for "+targetPrefecture);
+const tiles = [[13, 5], [14, 5], [13, 6], [14, 6], [13, 7], [14, 7]] as const;
+const stamp = (v: string) => Date.UTC(Number(v.slice(0,4)), Number(v.slice(4,6))-1,
+  Number(v.slice(6,8)), Number(v.slice(8,10)), Number(v.slice(10,12)));
+async function fetchTileWithRetry(url: string, label: string): Promise<Buffer> {
+  const attempts = 3;
+  for (let attempt = 1; attempt <= attempts; attempt++) {
+    try {
+      const response = await fetch(url, {cache:"no-store",signal:AbortSignal.timeout(15000)});
+      if (response.ok) return Buffer.from(await response.arrayBuffer());
+      if (response.status !== 404 && response.status !== 429 && response.status < 500) throw new Error("Non-retryable JMA tile HTTP "+response.status+" "+label);
+      if (attempt === attempts) throw new Error((response.status === 404 ? "INCOMPLETE_PROOF: missing JMA forecast tile HTTP 404 " : "JMA tile HTTP "+response.status+" ")+"after "+attempts+" attempts "+label);
+    } catch (error) {
+      if (attempt === attempts || String(error).includes("Non-retryable")) throw error;
+    }
+    await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
+  }
+  throw new Error("Unreachable JMA retry state "+label);
+}
+async function main() {
+  const now = Date.now();
+  const frames = (await fetchForecastTargetTimes())
+    .filter(f => stamp(f.validtime) > now && stamp(f.validtime) <= now + 30 * 60000).slice(0,6);
+  if (!frames.length) throw new Error("No future JMA frames within 30 minutes");
+  const results = [];
+  for (const frame of frames) {
+    const codes = new Map<string, { code: string; prefecture: string; municipality: string }>();
+    let rainyPixels = 0;
+    let rainyPixelsInTokyoMainlandBox = 0;
+    const tileDiagnostics: Array<{x:number;y:number;rainyPixels:number;tokyoMainlandBoxPixels:number;sampleRainCoordinates:Array<{longitude:number;latitude:number}>}> = [];
+    for (const [x,y] of tiles) {
+      const buffer = await fetchTileWithRetry(buildJmaRainTileUrl(frame,4,x,y),frame.validtime+" z4/"+x+"/"+y);
+      const scan = scanJmaTileAtLeast1mm(buffer);
+      if (scan.unknownPixels) throw new Error("Unknown JMA palette pixel");
+      rainyPixels += scan.rainPixels;
+      const points = scan.rainPixels ? locateJmaRainPixelsAtLeast1mm(buffer,4,x,y) : [];
+      const tokyoBox = points.filter(p => p.longitude >= 138.9 && p.longitude <= 140.2 && p.latitude >= 35.45 && p.latitude <= 35.9).length;
+      rainyPixelsInTokyoMainlandBox += tokyoBox;
+      tileDiagnostics.push({x,y,rainyPixels:scan.rainPixels,tokyoMainlandBoxPixels:tokyoBox,sampleRainCoordinates:points.filter((_,i)=>i%Math.max(1,Math.floor(points.length/3))===0).slice(0,3).map(p=>({longitude:Number(p.longitude.toFixed(3)),latitude:Number(p.latitude.toFixed(3))}))});
+      if (!scan.rainPixels) continue;
+      for (const area of municipalitiesForLightRainTile(buffer,4,x,y,areas)) codes.set(area.code,area);
+    }
+    results.push({validtime:frame.validtime,rainyPixels,rainyPixelsInTokyoMainlandBox,tileDiagnostics,municipalities:[...codes.values()]});
+  }
+  if (results.length !== 6) throw new Error("INCOMPLETE_PROOF: expected six 5-minute forecast frames, got "+results.length);
+  if (results.every(r => r.rainyPixels === 0)) throw new Error("No real JMA >=1mm rain pixels in sample");
+  if (results.every(r => r.municipalities.length === 0)) {
+    console.log(JSON.stringify({status:"INCONCLUSIVE",reason:results.every(r=>r.rainyPixelsInTokyoMainlandBox===0) ? "No rain in Tokyo mainland bounding box at sampled frames (diagnostic only)" : "Rain in Tokyo bounding box but no official N03 intersection (diagnostic only)",frames:results}));
+    throw new Error("INCOMPLETE_PROOF: no real rainy pixel intersected an official " + targetPrefecture + " municipality; do not claim municipality resolution");
+  }
+  console.log(JSON.stringify({mode:"REAL_JMA_OFFICIAL_N03_READ_ONLY",checkedAt:new Date().toISOString(),
+    prefecture:targetPrefecture,threshold:">=1mm/h",zoom:4,tiles:tiles.length,frames:results,coverage:"six coarse tiles only",
+    precision:"coarse pixel footprints; not suitable for publishing municipality alerts",
+    municipalityIdentity:"use N03 code as key; municipality names alone are not unique (e.g. Sapporo wards)",
+    productionWrites:false,blueskyPosts:false}));
+}
+main().catch(e=>{console.error(e);process.exitCode=1;});

```

### scripts/light-rain-mask-prepare.ts

```text
diff --git a/scripts/light-rain-mask-prepare.ts b/scripts/light-rain-mask-prepare.ts
new file mode 100644
index 000000000..773c1acaf
--- /dev/null
+++ b/scripts/light-rain-mask-prepare.ts
@@ -0,0 +1,78 @@
+/** Prepare a versioned LRPM archive from a private Supabase Storage signed URL.
+ * Read-only: downloads an existing object; never uploads or changes the DB.
+ * Usage: LRPM_ARCHIVE_URL=<signed-url> LRPM_ARCHIVE_SHA256=<sha256> \
+ *   npx tsx scripts/light-rain-mask-prepare.ts <cache-root>
+ * Then set JMA_Z10_PIXEL_MASK_DIR=<cache-root>/20260101-v1.
+ */
+import { createHash } from "node:crypto";
+import { execFileSync } from "node:child_process";
+import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
+import { tmpdir } from "node:os";
+import { join, resolve } from "node:path";
+import { openNationwidePixelMasks } from "../lib/weather/rain/lightRainPixelMaskLoader";
+
+const version = "20260101-v1";
+const destination = process.argv[2];
+const source = process.env.LRPM_ARCHIVE_URL;
+const expected = process.env.LRPM_ARCHIVE_SHA256;
+if (!destination || !source || !/^https:\/\//.test(source) || !expected || !/^[a-f0-9]{64}$/i.test(expected)) {
+  throw new Error("Specify cache-root, HTTPS LRPM_ARCHIVE_URL and 64-hex LRPM_ARCHIVE_SHA256");
+}
+const target = join(resolve(destination), version);
+function validate(root: string): void {
+  const manifest = JSON.parse(readFileSync(join(root, "manifest.json"), "utf8")) as { files: Record<string, unknown> };
+  if (Object.keys(manifest.files ?? {}).length !== 733) throw new Error("LRPM_TILE_COUNT_MISMATCH");
+  const masks = openNationwidePixelMasks(root, "20260101");
+  // Validate every file, including tiles that might never be rainy in a test run.
+  for (const key of Object.keys(manifest.files)) {
+    const match = /^z10\/(\d+)\/(\d+)\.bin$/.exec(key);
+    if (!match) throw new Error("LRPM_UNEXPECTED_FILE: " + key);
+    masks.load(Number(match[1]), Number(match[2]));
+  }
+}
+async function main() {
+  if (existsSync(target)) {
+    validate(target);
+    console.log(JSON.stringify({ event: "LRPM_CACHE_VALID", target, tiles: 733 }));
+    return;
+  }
+  const scratch = mkdtempSync(join(tmpdir(), "lrpm-"));
+  try {
+    const response = await fetch(source!, { cache: "no-store", signal: AbortSignal.timeout(120_000) });
+    if (!response.ok) throw new Error("LRPM_DOWNLOAD_FAILED: HTTP " + response.status);
+    const maxArchiveBytes = 10 * 1024 * 1024;
+    const declaredSize = Number(response.headers.get("content-length"));
+    if (declaredSize > maxArchiveBytes) throw new Error("LRPM_ARCHIVE_TOO_LARGE");
+    const bytes = Buffer.from(await response.arrayBuffer());
+    if (bytes.length > maxArchiveBytes) throw new Error("LRPM_ARCHIVE_TOO_LARGE");
+    const digest = createHash("sha256").update(bytes).digest("hex");
+    if (digest.toLowerCase() !== expected!.toLowerCase()) throw new Error("LRPM_ARCHIVE_CHECKSUM_MISMATCH");
+    const archive = join(scratch, "masks.tar.gz");
+    writeFileSync(archive, bytes);
+    const entries = execFileSync("tar", ["-tzf", archive], { encoding: "utf8", maxBuffer: 2_000_000 }).split("\n").filter(Boolean);
+    const listing = execFileSync("tar", ["-tvzf", archive], { encoding: "utf8", maxBuffer: 2_000_000 }).split("\n").filter(Boolean);
+    // Only regular files and directories: reject symlinks, hardlinks and special files.
+    if (listing.some(line => !["-", "d"].includes(line[0]))) throw new Error("LRPM_UNSAFE_ARCHIVE_ENTRY");
+    if (!entries.length || entries.some(e => e.startsWith("/") || e.split("/").includes("..") || e.includes("\\") || e.startsWith("-"))) {
+      throw new Error("LRPM_UNSAFE_ARCHIVE_PATH");
+    }
+    const unpacked = join(scratch, "unpacked");
+    mkdirSync(unpacked);
+    execFileSync("tar", ["-xzf", archive, "-C", unpacked, "--no-same-owner", "--no-same-permissions"]);
+    let root = unpacked;
+    if (!existsSync(join(root, "manifest.json"))) {
+      const dirs = readdirSync(root, { withFileTypes: true }).filter(e => e.isDirectory());
+      if (dirs.length !== 1) throw new Error("LRPM_ARCHIVE_LAYOUT_UNEXPECTED");
+      root = join(root, dirs[0].name);
+    }
+    validate(root);
+    mkdirSync(resolve(destination!), { recursive: true });
+    // Never overwrite an existing version: fail rather than replace in-use masks.
+    if (existsSync(target)) throw new Error("LRPM_CACHE_ALREADY_EXISTS");
+    renameSync(root, target);
+    console.log(JSON.stringify({ event: "LRPM_CACHE_PREPARED", target, tiles: 733, sha256: digest }));
+  } finally {
+    rmSync(scratch, { recursive: true, force: true });
+  }
+}
+main().catch(error => { console.error(error); process.exitCode = 1; });

```

### scripts/light-rain-nationwide-live.ts

```text
diff --git a/scripts/light-rain-nationwide-live.ts b/scripts/light-rain-nationwide-live.ts
new file mode 100644
index 000000000..a464c22ee
--- /dev/null
+++ b/scripts/light-rain-nationwide-live.ts
@@ -0,0 +1,82 @@
+/** Nationwide read-only JMA >=1mm/h municipality extraction against all 47 official N03 assets.
+ * Six z4 tiles cover the Japan geographic envelope; coarse resolution is NOT
+ * publication-grade and may include neighboring municipalities.
+ * Usage: npx tsx scripts/light-rain-nationwide-live.ts /tmp/n03-local
+ */
+import { requireCompleteNationwideN03 } from "../lib/weather/rain/lightRainNationwideN03";
+import { fetchForecastTargetTimes } from "../lib/weather/providers/jma/targetTimes";
+import { buildJmaRainTileUrl } from "../lib/weather/providers/jma/tileUrl";
+import { scanJmaTileAtLeast1mm } from "../lib/weather/rain/lightRainProof";
+import { municipalitiesForLightRainTile } from "../lib/weather/rain/lightRainMunicipalities";
+import type { AdministrativeArea } from "../lib/weather/rain/lightRainAdministrativeAreas";
+
+const root = process.argv[2];
+if (!root) throw new Error("Usage: npx tsx scripts/light-rain-nationwide-live.ts <47-prefecture-N03-root>");
+const tiles = [[13,5],[14,5],[13,6],[14,6],[13,7],[14,7]] as const;
+const stamp = (v:string) => Date.UTC(+v.slice(0,4), +v.slice(4,6)-1, +v.slice(6,8), +v.slice(8,10), +v.slice(10,12));
+const tileBounds = (x:number,y:number):[number,number,number,number] => {
+  const lon = (u:number) => u/16*360-180;
+  const lat = (v:number) => Math.atan(Math.sinh(Math.PI-2*Math.PI*v/16))*180/Math.PI;
+  return [lon(x),lat(y+1),lon(x+1),lat(y)];
+};
+function areaBounds(area:AdministrativeArea):[number,number,number,number] {
+  const polygons = area.geometry.type==="Polygon" ? [area.geometry.coordinates as number[][][]] : area.geometry.coordinates as number[][][][];
+  let w=Infinity,s=Infinity,e=-Infinity,n=-Infinity;
+  for (const polygon of polygons) for(const ring of polygon) for(const [x,y] of ring) {
+    w=Math.min(w,x);s=Math.min(s,y);e=Math.max(e,x);n=Math.max(n,y);
+  }
+  return [w,s,e,n];
+}
+async function tileBuffer(url:string,label:string):Promise<Buffer> {
+  for(let i=0;i<3;i++){
+    const started=performance.now();
+    let outcome="transport_error";
+    let httpStatus:number|undefined;
+    try {
+      const response=await fetch(url,{cache:"no-store",signal:AbortSignal.timeout(20000)});
+      httpStatus=response.status;
+      outcome="HTTP_"+response.status;
+      if(response.ok){
+        const buffer=Buffer.from(await response.arrayBuffer());
+        outcome="ok";
+        console.error(JSON.stringify({event:"JMA_TILE_FETCH",label,attempt:i+1,outcome,httpStatus,elapsedMs:Math.round(performance.now()-started),bytes:buffer.length}));
+        return buffer;
+      }
+      if(![404,429,500,502,503,504].includes(response.status))throw new Error("JMA HTTP "+response.status+" "+label);
+    } catch(error) {
+      if(!outcome.startsWith("HTTP_"))outcome=error instanceof Error?error.name:"TransportError";
+      if(i===2)throw error;
+    } finally {
+      if(outcome!=="ok")console.error(JSON.stringify({event:"JMA_TILE_FETCH",label,attempt:i+1,outcome,httpStatus,elapsedMs:Math.round(performance.now()-started)}));
+    }
+    if(i<2)await new Promise(resolve=>setTimeout(resolve,(i+1)*1500));
+  }
+  throw new Error("INCOMPLETE_JMA_TILE: "+label);
+}
+async function main(){
+  const coverage=requireCompleteNationwideN03(root);
+  const indexed=coverage.areas.map(area=>({area,bounds:areaBounds(area)}));
+  const perTile=tiles.map(([x,y])=>{
+    const [w,s,e,n]=tileBounds(x,y);
+    return {x,y,areas:indexed.filter(({bounds:b})=>b[0]<=e&&b[2]>=w&&b[1]<=n&&b[3]>=s).map(v=>v.area)};
+  });
+  const now=Date.now();
+  const frames=(await fetchForecastTargetTimes()).filter(f=>stamp(f.validtime)>now&&stamp(f.validtime)<=now+30*60000).slice(0,6);
+  if(frames.length!==6)throw new Error("INCOMPLETE_JMA_FRAMES: expected six future frames, got "+frames.length);
+  const results=[];
+  for(const frame of frames){
+    const municipalities=new Map<string,{code:string;prefecture:string;municipality:string}>();
+    let rainyPixels=0;
+    for(const tile of perTile){
+      const label=frame.validtime+" z4/"+tile.x+"/"+tile.y;
+      const buffer=await tileBuffer(buildJmaRainTileUrl(frame,4,tile.x,tile.y),label);
+      const scan=scanJmaTileAtLeast1mm(buffer);
+      if(scan.unknownPixels)throw new Error("UNKNOWN_JMA_PALETTE "+label);
+      rainyPixels+=scan.rainPixels;
+      if(scan.rainPixels)for(const area of municipalitiesForLightRainTile(buffer,4,tile.x,tile.y,tile.areas))municipalities.set(area.code,area);
+    }
+    results.push({validtime:frame.validtime,rainyPixels,municipalities:[...municipalities.values()].sort((a,b)=>a.code.localeCompare(b.code))});
+  }
+  console.log(JSON.stringify({mode:"NATIONWIDE_REAL_JMA_OFFICIAL_N03_READ_ONLY",checkedAt:new Date().toISOString(),prefectures:coverage.prefectures,municipalityDatasetSize:coverage.municipalities,tiles:tiles.length,threshold:">=1mm/h",frames:results,precision:"coarse z4; NOT publication-grade; z10 refinement pending",productionWrites:false,blueskyPosts:false}));
+}
+main().catch(e=>{console.error(e);process.exitCode=1});

```

### scripts/light-rain-nationwide-n03-audit.ts

```text
diff --git a/scripts/light-rain-nationwide-n03-audit.ts b/scripts/light-rain-nationwide-n03-audit.ts
new file mode 100644
index 000000000..e526e8383
--- /dev/null
+++ b/scripts/light-rain-nationwide-n03-audit.ts
@@ -0,0 +1,26 @@
+/** Read-only CLI audit for all 47 prepared N03 prefectures from PR #59.
+ * Usage: npx tsx scripts/light-rain-nationwide-n03-audit.ts /path/to/n03-data
+ * Missing or invalid prefecture data exits nonzero. No production calls.
+ */
+import { requireCompleteNationwideN03 } from "../lib/weather/rain/lightRainNationwideN03";
+
+const root = process.argv[2];
+if (!root) {
+  console.error("Usage: npx tsx scripts/light-rain-nationwide-n03-audit.ts <prepared-N03-root>");
+  process.exitCode = 2;
+} else {
+  try {
+    const { prefectures, municipalities, areas } = requireCompleteNationwideN03(root);
+    const prefectureNames = new Set(areas.map(area => area.prefecture));
+    if (prefectureNames.size !== 47) throw new Error("INCOMPLETE_N03_COVERAGE: expected 47 distinct prefecture names, got " + prefectureNames.size);
+    const sapporoSouth = areas.find(area => area.code === "01106");
+    if (process.argv.includes("--require-wards") &&
+      (sapporoSouth?.prefecture !== "北海道" || sapporoSouth.municipality !== "札幌市南区")) {
+      throw new Error("Official N03 ward name did not match 01106 / 札幌市南区");
+    }
+    console.log(JSON.stringify({ mode: "NATIONWIDE_N03_READ_ONLY_AUDIT", prefectures, municipalities, sapporoSouth: sapporoSouth?.municipality, complete: true, source: "PR59 prepared local N03", productionWrites: false, blueskyPosts: false }));
+  } catch (error) {
+    console.error(error);
+    process.exitCode = 1;
+  }
+}

```

### scripts/light-rain-official-n03-proof.ts

```text
diff --git a/scripts/light-rain-official-n03-proof.ts b/scripts/light-rain-official-n03-proof.ts
new file mode 100644
index 000000000..2de0b5923
--- /dev/null
+++ b/scripts/light-rain-official-n03-proof.ts
@@ -0,0 +1,31 @@
+import { readFileSync } from "node:fs";
+import { PNG } from "pngjs";
+import { parseOfficialN03ForLightRain, type N03FeatureCollection } from "../lib/weather/rain/lightRainOfficialN03";
+import { municipalitiesForLightRainTile } from "../lib/weather/rain/lightRainMunicipalities";
+
+/** Read-only official N03 + synthetic 1mm pixel proof. No Supabase or Bluesky access. */
+const path = process.argv[2];
+if (!path) throw new Error("Usage: npx tsx scripts/light-rain-official-n03-proof.ts <N03-20260101_13.geojson>");
+const collection = JSON.parse(readFileSync(path, "utf8")) as N03FeatureCollection;
+const areas = parseOfficialN03ForLightRain(collection);
+const ota = areas.find(a => a.code === "13111" && a.prefecture === "東京都" && a.municipality === "大田区");
+if (!ota) throw new Error("Official N03 Tokyo does not include Ota City / 13111");
+const rings: number[][][][] = ota.geometry.type === "Polygon" 
+  ? [ota.geometry.coordinates as number[][][]] 
+  : ota.geometry.coordinates as number[][][][];
+const vertices = rings.flatMap(p => p[0] ?? []);
+if (!vertices.length) throw new Error("Ota City has no outer ring");
+const lon = vertices.reduce((sum, p) => sum + p[0], 0) / vertices.length;
+const lat = vertices.reduce((sum, p) => sum + p[1], 0) / vertices.length;
+const zoom = 10, n = 2 ** zoom;
+const wx = (lon + 180) / 360 * n * 256;
+const wy = (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * n * 256;
+const tx = Math.floor(wx / 256), ty = Math.floor(wy / 256);
+const px = Math.floor(wx) - tx * 256, py = Math.floor(wy) - ty * 256;
+const png = new PNG({ width: 256, height: 256 });
+png.data.fill(0);
+png.data.set([160, 210, 255, 255], (py * 256 + px) * 4);
+const matches = municipalitiesForLightRainTile(PNG.sync.write(png), zoom, tx, ty, areas);
+if (!matches.some(m => m.code === "13111")) throw new Error("Synthetic 1mm pixel did not intersect real Ota geometry");
+console.log(JSON.stringify({ mode: "OFFICIAL_N03_SYNTHETIC_1MM_PIXEL", source: path, municipalities: areas.length,
+  target: "13111 大田区", matched: matches.filter(m => m.code === "13111"), rain: "synthetic", productionWrites: false }));

```

### scripts/light-rain-pixel-mask-benchmark.ts

```text
diff --git a/scripts/light-rain-pixel-mask-benchmark.ts b/scripts/light-rain-pixel-mask-benchmark.ts
new file mode 100644
index 000000000..9ed921063
--- /dev/null
+++ b/scripts/light-rain-pixel-mask-benchmark.ts
@@ -0,0 +1,94 @@
+/** Benchmark for Issue #220: production exact matcher vs precomputed masks.
+ *
+ * Read-only. Builds synthetic rain tiles in memory (deterministic patterns),
+ * times `municipalitiesForLightRainTile` against
+ * `municipalitiesForLightRainTileWithMasks` on the same real N03 areas, and
+ * asserts both return identical municipality sets for every pattern.
+ *
+ * Usage:
+ *   npx tsx scripts/light-rain-pixel-mask-benchmark.ts <n03-root> <mask-dir> \
+ *     <tileX> <tileY> --prefectures 34,35 [--zoom 10]
+ *
+ * Note: the production matcher keeps an in-process per-pixel decision cache
+ * (64 MiB LRU), so its first call for a tile is the cold cost and later calls
+ * are progressively warmer. The mask path has no such state.
+ */
+import { readFileSync } from "node:fs";
+import { join } from "node:path";
+import { PNG } from "pngjs";
+import { loadPreparedN03ForProof } from "../lib/weather/rain/lightRainN03LocalProof";
+import type { AdministrativeArea } from "../lib/weather/rain/lightRainAdministrativeAreas";
+import { municipalitiesForLightRainTile } from "../lib/weather/rain/lightRainMunicipalities";
+import {
+  decodeTilePixelMasks,
+  municipalitiesForLightRainTileWithMasks,
+} from "../lib/weather/rain/lightRainPixelMasks";
+
+const args = process.argv.slice(2);
+const [n03Root, maskDir, tileXArg, tileYArg] = args;
+if (!n03Root || !maskDir || !tileXArg || !tileYArg) {
+  throw new Error("Usage: <n03-root> <mask-dir> <tileX> <tileY> --prefectures 34,35 [--zoom 10]");
+}
+function opt(name: string, fallback: string): string {
+  const i = args.indexOf(name);
+  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
+}
+const zoom = Number(opt("--zoom", "10"));
+const tileX = Number(tileXArg), tileY = Number(tileYArg);
+const prefectures = opt("--prefectures", "").split(",").map((s) => s.trim()).filter(Boolean);
+if (!prefectures.length) throw new Error("--prefectures is required");
+
+const areas: AdministrativeArea[] = [];
+for (const code of prefectures) {
+  areas.push(...loadPreparedN03ForProof(join(n03Root, `${code}.areas.json`), code));
+}
+
+function rainTile(seed: number, fraction: number): Buffer {
+  const tile = new PNG({ width: 256, height: 256 });
+  tile.data.fill(0);
+  let state = seed >>> 0;
+  const rand = () => (state = (state * 1664525 + 1013904223) >>> 0) / 2 ** 32;
+  for (let i = 0; i < 256 * 256; i++) {
+    if (rand() < fraction) tile.data.set([160, 210, 255, 255], i * 4);
+  }
+  return PNG.sync.write(tile);
+}
+
+function main() {
+  const maskPath = join(maskDir, `z${zoom}`, String(tileX), `${tileY}.bin`);
+  const raw = readFileSync(maskPath);
+  const decodeStarted = performance.now();
+  const masks = decodeTilePixelMasks(raw);
+  const decodeMs = performance.now() - decodeStarted;
+
+  const patterns: Array<{ name: string; tile: Buffer }> = [
+    { name: "all-rain", tile: rainTile(42, 1) },
+    { name: "rain-30pct", tile: rainTile(7, 0.3) },
+    { name: "rain-5pct", tile: rainTile(9, 0.05) },
+  ];
+
+  const results = [];
+  for (const { name, tile } of patterns) {
+    let t = performance.now();
+    const expected = municipalitiesForLightRainTile(tile, zoom, tileX, tileY, areas);
+    const productionMs = performance.now() - t;
+    t = performance.now();
+    const masked = municipalitiesForLightRainTileWithMasks(tile, zoom, tileX, tileY, masks, areas);
+    const maskMs = performance.now() - t;
+    const identical = JSON.stringify(expected) === JSON.stringify(masked);
+    if (!identical) throw new Error(`RESULT MISMATCH on ${name}`);
+    results.push({
+      pattern: name, municipalities: expected.length,
+      productionMs: Math.round(productionMs), maskMs: Math.round(maskMs * 10) / 10, identical,
+    });
+  }
+
+  console.log(JSON.stringify({
+    event: "PIXEL_MASK_BENCHMARK",
+    tile: `${tileX}/${tileY}`, zoom, areas: areas.length,
+    maskFileBytes: raw.length, maskEntries: masks.entries.length,
+    decodeMs: Math.round(decodeMs * 10) / 10, results,
+  }, null, 2));
+}
+
+main();

```

### scripts/light-rain-pixel-mask-generate.ts

```text
diff --git a/scripts/light-rain-pixel-mask-generate.ts b/scripts/light-rain-pixel-mask-generate.ts
new file mode 100644
index 000000000..817b33143
--- /dev/null
+++ b/scripts/light-rain-pixel-mask-generate.ts
@@ -0,0 +1,218 @@
+/** Generate precomputed z10 tile x N03 area pixel masks for Issue #220.
+ *
+ * Read-only against the prepared N03 dataset: it reads `<n03-root>/NN.areas.json`
+ * files (the fixed nationwide set, Supabase bucket `national-rain-n03`,
+ * version folder given by --n03-version) and writes mask artifacts plus a
+ * manifest under <out-dir>. It never writes to the N03 source, the database,
+ * or any production path.
+ *
+ * Usage:
+ *   npx tsx scripts/light-rain-pixel-mask-generate.ts <n03-root> <out-dir> \
+ *     [--prefectures 01,02,...] [--n03-version 20260101] [--zoom 10] \
+ *     [--shard 0/4] [--skip-existing]
+ *   npx tsx scripts/light-rain-pixel-mask-generate.ts --merge-manifests <out-dir>
+ *
+ * Generation is embarrassingly parallel: tiles are independent, so --shard
+ * i/n assigns each process a disjoint slice of the sorted tile list and each
+ * shard writes manifest-shard-<i>.json. --merge-manifests combines the shard
+ * manifests into manifest.json. --skip-existing makes a run resumable by
+ * leaving tile files that already decode with the expected header in place.
+ *
+ * Every pixel decision is made by the production matcher itself
+ * (`affectedAdministrativeAreas`), so the artifacts are exact by
+ * construction. Generation is a one-time, offline cost per N03 version.
+ */
+import { createHash } from "node:crypto";
+import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
+import { join } from "node:path";
+import { loadPreparedN03ForProof } from "../lib/weather/rain/lightRainN03LocalProof";
+import type { AdministrativeArea } from "../lib/weather/rain/lightRainAdministrativeAreas";
+import {
+  PIXEL_MASK_ALGORITHM_VERSION,
+  PIXEL_MASK_FORMAT_VERSION,
+  computeAreaPixelMask,
+  computeAreaPixelMaskFast,
+  decodeTilePixelMasks,
+  encodeTilePixelMasks,
+  type TilePixelMaskEntry,
+} from "../lib/weather/rain/lightRainPixelMasks";
+
+const args = process.argv.slice(2);
+
+if (args[0] === "--merge-manifests") {
+  const dir = args[1];
+  if (!dir) throw new Error("Usage: --merge-manifests <out-dir>");
+  const shards = readdirSync(dir)
+    .filter((name) => /^manifest-shard-\d+\.json$/.test(name))
+    .sort()
+    .map((name) => JSON.parse(readFileSync(join(dir, name), "utf8")));
+  if (!shards.length) throw new Error("No manifest-shard-*.json found");
+  const first = shards[0];
+  for (const shard of shards) {
+    if (shard.formatVersion !== first.formatVersion ||
+        shard.algorithmVersion !== first.algorithmVersion ||
+        shard.n03Version !== first.n03Version || shard.zoom !== first.zoom) {
+      throw new Error("Shard manifests disagree on format/algorithm/N03 version or zoom");
+    }
+  }
+  const files: Record<string, { bytes: number; sha256: string }> = {};
+  for (const shard of shards) Object.assign(files, shard.files);
+  const merged = {
+    format: first.format,
+    formatVersion: first.formatVersion,
+    algorithmVersion: first.algorithmVersion,
+    n03Version: first.n03Version,
+    zoom: first.zoom,
+    generatedAt: shards.map((s) => s.generatedAt).sort()[0],
+    generationMs: shards.reduce((sum, s) => sum + s.generationMs, 0),
+    prefectures: first.prefectures,
+    municipalities: first.municipalities,
+    tiles: Object.keys(files).length,
+    entries: shards.reduce((sum, s) => sum + s.entries, 0),
+    totalBytes: shards.reduce((sum, s) => sum + s.totalBytes, 0),
+    files,
+  };
+  writeFileSync(join(dir, "manifest.json"), JSON.stringify(merged, null, 2));
+  console.log(JSON.stringify({ event: "PIXEL_MASK_MANIFEST_MERGED", tiles: merged.tiles, entries: merged.entries, totalBytes: merged.totalBytes }));
+  process.exit(0);
+}
+
+const n03Root = args[0];
+const outDir = args[1];
+if (!n03Root || !outDir) throw new Error("Usage: <n03-root> <out-dir> [--prefectures ..] [--n03-version ..] [--zoom ..] [--shard i/n] [--skip-existing]");
+
+function opt(name: string, fallback: string): string {
+  const i = args.indexOf(name);
+  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
+}
+const n03Version = opt("--n03-version", "unknown");
+const zoom = Number(opt("--zoom", "10"));
+const shardSpec = opt("--shard", "");
+const shardIndex = shardSpec ? Number(shardSpec.split("/")[0]) : -1;
+const shardCount = shardSpec ? Number(shardSpec.split("/")[1]) : 1;
+if (shardSpec && (!Number.isInteger(shardIndex) || !Number.isInteger(shardCount) ||
+    shardIndex < 0 || shardIndex >= shardCount)) {
+  throw new Error(`Invalid --shard ${shardSpec}`);
+}
+const skipExisting = args.includes("--skip-existing");
+// Default is the fast exact path (segment grid + corner classification).
+// --reference uses the per-pixel production-matcher path instead; both must
+// produce identical masks (see the parity script).
+const computeMask = args.includes("--reference") ? computeAreaPixelMask : computeAreaPixelMaskFast;
+const prefectureFilter = opt("--prefectures", "")
+  .split(",").map((s) => s.trim()).filter(Boolean);
+const ALL = Array.from({ length: 47 }, (_, i) => String(i + 1).padStart(2, "0"));
+const prefectures = prefectureFilter.length ? prefectureFilter : ALL;
+
+type Bounds = [west: number, south: number, east: number, north: number];
+function areaBounds(area: AdministrativeArea): Bounds {
+  const polys = area.geometry.type === "Polygon"
+    ? [area.geometry.coordinates as number[][][]]
+    : area.geometry.coordinates as number[][][][];
+  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
+  for (const p of polys) for (const ring of p) for (const [x, y] of ring) {
+    w = Math.min(w, x); s = Math.min(s, y); e = Math.max(e, x); n = Math.max(n, y);
+  }
+  return [w, s, e, n];
+}
+const tileXForLon = (lon: number) => Math.floor((lon + 180) / 360 * 2 ** zoom);
+const tileYForLat = (lat: number) => {
+  const safe = Math.max(-85.05112878, Math.min(85.05112878, lat));
+  const rad = safe * Math.PI / 180;
+  return Math.floor((1 - Math.asinh(Math.tan(rad)) / Math.PI) / 2 * 2 ** zoom);
+};
+
+function main() {
+  const startedAt = new Date();
+  const areas: AdministrativeArea[] = [];
+  for (const code of prefectures) {
+    const file = join(n03Root, `${code}.areas.json`);
+    if (!existsSync(file)) throw new Error(`INCOMPLETE_N03: missing ${file}`);
+    areas.push(...loadPreparedN03ForProof(file, code));
+  }
+
+  // Candidate tiles per area from area bounds (generation-side narrowing
+  // only; every stored decision still comes from the production matcher).
+  const candidates = new Map<string, { tileX: number; tileY: number; areas: AdministrativeArea[] }>();
+  for (const area of areas) {
+    const [w, s, e, n] = areaBounds(area);
+    for (let tx = tileXForLon(w); tx <= tileXForLon(e); tx++) {
+      for (let ty = tileYForLat(n); ty <= tileYForLat(s); ty++) {
+        const key = `${tx}/${ty}`;
+        let slot = candidates.get(key);
+        if (!slot) { slot = { tileX: tx, tileY: ty, areas: [] }; candidates.set(key, slot); }
+        slot.areas.push(area);
+      }
+    }
+  }
+
+  const sortedTiles = [...candidates.values()].sort((a, b) => a.tileX - b.tileX || a.tileY - b.tileY);
+  const tiles = shardSpec
+    ? sortedTiles.filter((_, i) => i % shardCount === shardIndex)
+    : sortedTiles;
+  const files: Record<string, { bytes: number; sha256: string }> = {};
+  let totalBytes = 0;
+  let totalEntries = 0;
+  const generationStarted = performance.now();
+
+  for (const { tileX, tileY, areas: tileAreas } of tiles) {
+    const tileStarted = performance.now();
+    const rel = join(`z${zoom}`, String(tileX), `${tileY}.bin`);
+    const path = join(outDir, rel);
+    if (skipExisting && existsSync(path)) {
+      try {
+        const existing = readFileSync(path);
+        const decoded = decodeTilePixelMasks(existing);
+        if (decoded.zoom === zoom && decoded.tileX === tileX && decoded.tileY === tileY) {
+          files[rel] = { bytes: existing.length, sha256: createHash("sha256").update(existing).digest("hex") };
+          totalBytes += existing.length;
+          totalEntries += decoded.entries.length;
+          console.log(JSON.stringify({
+            event: "PIXEL_MASK_TILE_SKIPPED", tile: `${tileX}/${tileY}`,
+            entries: decoded.entries.length, bytes: existing.length,
+          }));
+          continue;
+        }
+      } catch { /* fall through and regenerate */ }
+    }
+    const entries: TilePixelMaskEntry[] = [];
+    for (const area of tileAreas) {
+      const mask = computeMask(zoom, tileX, tileY, area);
+      if (mask.some((byte) => byte !== 0)) entries.push({ code: area.code, mask });
+    }
+    if (!entries.length) continue;
+    const encoded = encodeTilePixelMasks({ zoom, tileX, tileY, entries });
+    mkdirSync(join(outDir, `z${zoom}`, String(tileX)), { recursive: true });
+    writeFileSync(path, encoded);
+    files[rel] = { bytes: encoded.length, sha256: createHash("sha256").update(encoded).digest("hex") };
+    totalBytes += encoded.length;
+    totalEntries += entries.length;
+    console.log(JSON.stringify({
+      event: "PIXEL_MASK_TILE_DONE", tile: `${tileX}/${tileY}`,
+      candidates: tileAreas.length, entries: entries.length,
+      bytes: encoded.length, ms: Math.round(performance.now() - tileStarted),
+    }));
+  }
+
+  const manifest = {
+    format: "light-rain-pixel-masks",
+    formatVersion: PIXEL_MASK_FORMAT_VERSION,
+    algorithmVersion: PIXEL_MASK_ALGORITHM_VERSION,
+    n03Version,
+    zoom,
+    generatedAt: startedAt.toISOString(),
+    generationMs: Math.round(performance.now() - generationStarted),
+    prefectures,
+    municipalities: areas.length,
+    tiles: Object.keys(files).length,
+    entries: totalEntries,
+    totalBytes,
+    files,
+  };
+  mkdirSync(outDir, { recursive: true });
+  const manifestName = shardSpec ? `manifest-shard-${shardIndex}.json` : "manifest.json";
+  writeFileSync(join(outDir, manifestName), JSON.stringify(manifest, null, 2));
+  console.log(JSON.stringify({ event: "PIXEL_MASK_GENERATION_DONE", shard: shardSpec || "all", ...manifest, files: undefined }));
+}
+
+main();

```

### scripts/light-rain-pixel-mask-parity.ts

```text
diff --git a/scripts/light-rain-pixel-mask-parity.ts b/scripts/light-rain-pixel-mask-parity.ts
new file mode 100644
index 000000000..28700e301
--- /dev/null
+++ b/scripts/light-rain-pixel-mask-parity.ts
@@ -0,0 +1,90 @@
+/**
+ * Parity check (Issue #220 deliverable): the fast mask path
+ * (`computeAreaPixelMaskFast`) must produce byte-identical masks to the
+ * reference path (`computeAreaPixelMask`, which asks the production matcher
+ * about every pixel) on real N03 data.
+ *
+ * Usage:
+ *   npx tsx scripts/light-rain-pixel-mask-parity.ts <n03-root> <tileX> <tileY> \
+ *     --prefectures 34,35 [--zoom 10]
+ *
+ * Prints one JSON line per area and a summary; exits 1 on any difference.
+ */
+import { join } from "node:path";
+import { loadPreparedN03ForProof } from "../lib/weather/rain/lightRainN03LocalProof";
+import type { AdministrativeArea } from "../lib/weather/rain/lightRainAdministrativeAreas";
+import {
+  computeAreaPixelMask,
+  computeAreaPixelMaskFast,
+} from "../lib/weather/rain/lightRainPixelMasks";
+
+const args = process.argv.slice(2);
+const n03Root = args[0];
+const tileX = Number(args[1]);
+const tileY = Number(args[2]);
+function opt(name: string, fallback: string): string {
+  const i = args.indexOf(name);
+  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
+}
+const zoom = Number(opt("--zoom", "10"));
+const prefectures = opt("--prefectures", "").split(",").filter(Boolean);
+if (!n03Root || !Number.isInteger(tileX) || !Number.isInteger(tileY) || !prefectures.length) {
+  throw new Error("Usage: <n03-root> <tileX> <tileY> --prefectures 34,35 [--zoom 10]");
+}
+
+const size = 256 * 2 ** zoom;
+function areaOverlapsTile(area: AdministrativeArea): boolean {
+  const polys = area.geometry.type === "Polygon"
+    ? [area.geometry.coordinates as number[][][]]
+    : area.geometry.coordinates as number[][][][];
+  for (const polygon of polys) {
+    let west = Infinity, south = Infinity, east = -Infinity, north = -Infinity;
+    for (const ring of polygon) for (const [x, y] of ring) {
+      west = Math.min(west, x); south = Math.min(south, y);
+      east = Math.max(east, x); north = Math.max(north, y);
+    }
+    const gx0 = Math.floor((west + 180) / 360 * size) - 1;
+    const gx1 = Math.floor((east + 180) / 360 * size) + 1;
+    const latToGy = (lat: number) => {
+      const rad = Math.max(-85.05112878, Math.min(85.05112878, lat)) * Math.PI / 180;
+      return Math.floor((1 - Math.asinh(Math.tan(rad)) / Math.PI) / 2 * size);
+    };
+    const gy0 = latToGy(north) - 1, gy1 = latToGy(south) + 1;
+    if (gx1 >= tileX * 256 && gx0 <= tileX * 256 + 255 && gy1 >= tileY * 256 && gy0 <= tileY * 256 + 255) {
+      return true;
+    }
+  }
+  return false;
+}
+
+function main() {
+  const candidates: AdministrativeArea[] = [];
+  for (const prefCode of prefectures) {
+    const areas = loadPreparedN03ForProof(join(n03Root, `${prefCode}.areas.json`), prefCode);
+    for (const area of areas) if (areaOverlapsTile(area)) candidates.push(area);
+  }
+  console.log(JSON.stringify({ event: "PIXEL_MASK_PARITY_START", tile: `${tileX}/${tileY}`, candidates: candidates.length }));
+  let mismatches = 0;
+  for (const area of candidates) {
+    const started = performance.now();
+    const reference = computeAreaPixelMask(zoom, tileX, tileY, area);
+    const referenceMs = performance.now() - started;
+    const fastStarted = performance.now();
+    const fast = computeAreaPixelMaskFast(zoom, tileX, tileY, area);
+    const fastMs = performance.now() - fastStarted;
+    let differingPixels = 0;
+    for (let i = 0; i < reference.length; i++) {
+      const diff = reference[i] ^ fast[i];
+      for (let bit = 0; bit < 8; bit++) if (diff & (1 << bit)) differingPixels++;
+    }
+    if (differingPixels > 0) mismatches++;
+    console.log(JSON.stringify({
+      event: "PIXEL_MASK_PARITY_AREA", code: area.code, municipality: area.municipality,
+      differingPixels, referenceMs: Math.round(referenceMs), fastMs: Math.round(fastMs),
+    }));
+  }
+  console.log(JSON.stringify({ event: "PIXEL_MASK_PARITY_DONE", tile: `${tileX}/${tileY}`, candidates: candidates.length, mismatches }));
+  if (mismatches > 0) process.exit(1);
+}
+
+main();

```

### scripts/light-rain-prepare-official-n03.ts

```text
diff --git a/scripts/light-rain-prepare-official-n03.ts b/scripts/light-rain-prepare-official-n03.ts
new file mode 100644
index 000000000..553e08fdb
--- /dev/null
+++ b/scripts/light-rain-prepare-official-n03.ts
@@ -0,0 +1,22 @@
+/** Offline, read-only preparation of official N03 GeoJSON for the PR #59-compatible audit.
+ * Usage: npx tsx scripts/light-rain-prepare-official-n03.ts <prefecture-code> <official-geojson> <output-root>
+ * Does not download or write to production Storage.
+ */
+import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
+import { join } from "node:path";
+import { ALL_PREFECTURE_CODES } from "../lib/weather/rain/lightRainNationwideN03";
+import { parseOfficialN03ForLightRain, type N03FeatureCollection } from "../lib/weather/rain/lightRainOfficialN03";
+
+const [code, source, root] = process.argv.slice(2);
+if (!ALL_PREFECTURE_CODES.includes(code) || !source || !root) {
+  throw new Error("Usage: npx tsx scripts/light-rain-prepare-official-n03.ts <01..47> <official-geojson> <output-root>");
+}
+const collection = JSON.parse(readFileSync(source, "utf8")) as N03FeatureCollection;
+const areas = parseOfficialN03ForLightRain(collection);
+if (!areas.length) throw new Error("INCOMPLETE_N03_COVERAGE: no municipalities for " + code);
+if (areas.some(a => !a.code.startsWith(code))) throw new Error("INCOMPLETE_N03_COVERAGE: foreign prefecture code in " + code);
+if (new Set(areas.map(a => a.prefecture)).size !== 1) throw new Error("INCOMPLETE_N03_COVERAGE: conflicting prefecture names in " + code);
+mkdirSync(root, { recursive: true });
+const target = join(root, code + ".areas.json");
+writeFileSync(target, JSON.stringify(areas));
+console.log(JSON.stringify({mode:"PREPARE_OFFICIAL_N03_LOCAL_ONLY",prefectureCode:code,municipalities:areas.length,target,productionWrites:false}));

```

### scripts/light-rain-z10-refine.ts

```text
diff --git a/scripts/light-rain-z10-refine.ts b/scripts/light-rain-z10-refine.ts
new file mode 100644
index 000000000..5bafe9c64
--- /dev/null
+++ b/scripts/light-rain-z10-refine.ts
@@ -0,0 +1,296 @@
+/** Read-only z10 verification of nationwide z4 municipality candidates.
+ * Fail closed when the requested candidate set exceeds the tile budget.
+ * Usage: npx tsx scripts/light-rain-z10-refine.ts <47-N03-root>
+ */
+import { setTimeout as delay } from "node:timers/promises";
+import { requireCompleteNationwideN03 } from "../lib/weather/rain/lightRainNationwideN03";
+import { fetchForecastTargetTimes, type JmaTargetTime } from "../lib/weather/providers/jma/targetTimes";
+import { buildJmaRainTileUrl } from "../lib/weather/providers/jma/tileUrl";
+import { locateJmaRainPixelsAtLeast1mm, scanJmaTileAtLeast1mm } from "../lib/weather/rain/lightRainProof";
+import { municipalitiesForLightRainTile } from "../lib/weather/rain/lightRainMunicipalities";
+import { municipalitiesForLightRainTileWithMasks } from "../lib/weather/rain/lightRainPixelMasks";
+import { openNationwidePixelMasks } from "../lib/weather/rain/lightRainPixelMaskLoader";
+import { forecastTime } from "../lib/weather/rain/nationalForecastSnapshot";
+import type { AdministrativeArea } from "../lib/weather/rain/lightRainAdministrativeAreas";
+
+const root=process.argv[2];
+if(!root)throw new Error("N03 root required");
+const MAX_TILES=Number(process.env.Z10_MAX_TILES||"2500");
+// Explicit opt-in: without an artifact directory, retain the original matcher.
+// When enabled, missing/stale/corrupt masks are fatal (never silently empty).
+const maskDir = process.env.JMA_Z10_PIXEL_MASK_DIR;
+const pixelMasks = maskDir ? openNationwidePixelMasks(maskDir, process.env.JMA_N03_VERSION || "20260101") : undefined;
+const tiles4=[[13,5],[14,5],[13,6],[14,6],[13,7],[14,7]] as const;
+const FIVE_MINUTES = 300_000;
+const lon=(x:number,z:number)=>x/(2**z)*360-180;
+const lat=(y:number,z:number)=>Math.atan(Math.sinh(Math.PI-2*Math.PI*y/(2**z)))*180/Math.PI;
+function bbox(area:AdministrativeArea):[number,number,number,number]{
+  const polys=area.geometry.type==="Polygon"?[area.geometry.coordinates as number[][][]]:area.geometry.coordinates as number[][][][];
+  let w=Infinity,s=Infinity,e=-Infinity,n=-Infinity;
+  for(const p of polys)for(const ring of p)for(const [x,y]of ring){w=Math.min(w,x);s=Math.min(s,y);e=Math.max(e,x);n=Math.max(n,y);}
+  return [w,s,e,n];
+}
+const xy=(longitude:number,latitude:number,z:number):[number,number]=>{
+  const safe=Math.max(-85.05112878,Math.min(85.05112878,latitude));
+  const rad=safe*Math.PI/180;
+  return [Math.floor((longitude+180)/360*2**z),Math.floor((1-Math.asinh(Math.tan(rad))/Math.PI)/2*2**z)];
+};
+async function fetchTile(frame:{basetime:string;validtime:string},z:number,x:number,y:number, signal:AbortSignal){
+  const url=buildJmaRainTileUrl(frame,z,x,y);
+  const attempts: string[] = [];
+  for (let attempt = 0; attempt < 2; attempt++) {
+    signal.throwIfAborted();
+    const started = performance.now();
+    let outcome = "transport_error";
+    try {
+      const response = await fetch(url, { cache: "no-store", signal: AbortSignal.any([signal, AbortSignal.timeout(8_000)]) });
+      const headersMs = Math.round(performance.now()-started);
+      outcome = "HTTP_" + response.status;
+      if (response.ok) {
+        const bytes = Buffer.from(await response.arrayBuffer());
+        const bodyDoneMs = Math.round(performance.now()-started);
+        outcome = "ok";
+        console.log(JSON.stringify({event:"JMA_TILE_FETCH",basetime:frame.basetime,validtime:frame.validtime,z,x,y,attempt:attempt+1,outcome:"ok",httpStatus:response.status,headersMs,bodyMs:bodyDoneMs-headersMs,elapsedMs:bodyDoneMs,bytes:bytes.length,cacheStatus:response.headers.get("x-cache")}));
+        return bytes;
+      }
+      attempts.push("HTTP " + response.status);
+      if (![404, 408, 429, 500, 502, 503, 504].includes(response.status)) break;
+    } catch (error) {
+      outcome = signal.aborted ? "slot_deadline_abort" : error instanceof Error ? error.name : "TransportError";
+      attempts.push(outcome);
+    } finally {
+      if (outcome !== "ok") {
+        console.log(JSON.stringify({event:"JMA_TILE_FETCH",basetime:frame.basetime,validtime:frame.validtime,z,x,y,attempt:attempt+1,outcome,elapsedMs:Math.round(performance.now()-started)}));
+      }
+    }
+    if (attempt < 1) await delay(500, undefined, { signal });
+  }
+  throw new Error(`INCOMPLETE_JMA_TILE ${url} attempts: ${attempts.join(", ")}`);
+}
+function selectFrames(targets: JmaTargetTime[], now: number): JmaTargetTime[] {
+  const basetime = targets
+    .map(frame => frame.basetime)
+    .filter(base => forecastTime(base) <= now && now - forecastTime(base) < 2 * FIVE_MINUTES)
+    .sort().at(-1);
+  if (!basetime) throw new Error("NO_FRESH_JMA_BASETIME");
+  const base = forecastTime(basetime);
+  const frames = targets.filter(frame => frame.basetime === basetime
+    && forecastTime(frame.validtime) > base && forecastTime(frame.validtime) <= base + 6 * FIVE_MINUTES);
+  if (frames.length !== 6 || frames.some((frame, i) => forecastTime(frame.validtime) !== base + (i + 1) * FIVE_MINUTES)) {
+    throw new Error("INCOMPLETE_JMA_FRAMES: expected six consecutive forecast frames from one basetime");
+  }
+  return frames;
+}
+
+async function refineFrame(
+  frame: JmaTargetTime,
+  indexed: Array<{ area: AdministrativeArea; b: ReturnType<typeof bbox> }>,
+  areaByCode: Map<string, AdministrativeArea>,
+  signal: AbortSignal,
+) {
+  const started = performance.now();
+  const candidates = new Map<string, AdministrativeArea>();
+  const rainyZ10Tiles = new Map<string, { x: number; y: number }>();
+  for (const [x, y] of tiles4) {
+    const bounds = [lon(x, 4), lat(y + 1, 4), lon(x + 1, 4), lat(y, 4)];
+    const relevant = indexed.filter(({ b }) => b[0] <= bounds[2] && b[2] >= bounds[0]
+      && b[1] <= bounds[3] && b[3] >= bounds[1]).map(({ area }) => area);
+    const buffer = await fetchTile(frame, 4, x, y, signal);
+    const pixels = locateJmaRainPixelsAtLeast1mm(buffer, 4, x, y);
+    if (!pixels.length) continue;
+    for (const area of municipalitiesForLightRainTile(buffer, 4, x, y, relevant)) {
+      candidates.set(area.code, areaByCode.get(area.code)!);
+    }
+    // Each z4 PNG pixel spans 1/4 of a z10 tile and the grids share an origin.
+    for (const { pixelX, pixelY } of pixels) {
+      const tileX = x * 64 + Math.floor(pixelX / 4);
+      const tileY = y * 64 + Math.floor(pixelY / 4);
+      rainyZ10Tiles.set(tileX + "/" + tileY, { x: tileX, y: tileY });
+    }
+  }
+  const z4Done = performance.now();
+  const tileMap = new Map<string, { x: number; y: number; areas: AdministrativeArea[] }>();
+  for (const area of candidates.values()) {
+    const [w, s, e, n] = bbox(area);
+    const [minX, minY] = xy(w, n, 10), [maxX, maxY] = xy(e, s, 10);
+    for (const [key, { x, y }] of rainyZ10Tiles) {
+      if (x < minX || x > maxX || y < minY || y > maxY) continue;
+      const entry = tileMap.get(key) ?? { x, y, areas: [] };
+      entry.areas.push(area);
+      tileMap.set(key, entry);
+    }
+  }
+  if (tileMap.size > MAX_TILES) {
+    throw new Error(`Z10_TILE_BUDGET_EXCEEDED: ${tileMap.size} > ${MAX_TILES}; no partial result accepted`);
+  }
+  const tilePlanDone=performance.now();
+  const matched=new Map<string,{code:string;prefecture:string;municipality:string}>();
+  let z10NetworkMs=0,z10MatchingMs=0;
+  const entries=[...tileMap.values()];
+  const z10Concurrency = Number(process.env.JMA_Z10_CONCURRENCY ?? "4");
+  if (![4, 8].includes(z10Concurrency)) throw new Error("JMA_Z10_CONCURRENCY must be 4 or 8");
+  let rainyTiles=0;
+  for(let i=0;i<entries.length;i+=z10Concurrency){
+    signal.throwIfAborted();
+    const batch=entries.slice(i,i+z10Concurrency);
+    const outcomes=await Promise.allSettled(batch.map(async t=>{
+      const fetchStart=performance.now();
+      const buffer=await fetchTile(frame,10,t.x,t.y,signal);
+      const fetchMs=performance.now()-fetchStart;
+      const matchStart=performance.now();
+      const scan=scanJmaTileAtLeast1mm(buffer);
+      const decodeMs=performance.now()-matchStart;
+      if(scan.unknownPixels)throw new Error("UNKNOWN_JMA_PIXEL_Z10 "+t.x+"/"+t.y);
+      const municipalities=scan.rainPixels
+        ? pixelMasks
+          ? municipalitiesForLightRainTileWithMasks(buffer,10,t.x,t.y,pixelMasks.load(t.x,t.y),t.areas)
+          : municipalitiesForLightRainTile(buffer,10,t.x,t.y,t.areas)
+        : [];
+      const matchingMs=performance.now()-matchStart;
+      console.log(JSON.stringify({event:"JMA_TILE_PROCESS",basetime:frame.basetime,validtime:frame.validtime,z:10,x:t.x,y:t.y,decodeMs:Math.round(decodeMs),matchingMs:Math.round(matchingMs),fetchMs:Math.round(fetchMs)}));
+      return {scan,municipalities,fetchMs,matchingMs};
+    }));
+    for (const outcome of outcomes) {
+      if (outcome.status === "rejected") throw outcome.reason;
+      const { scan, municipalities, fetchMs, matchingMs } = outcome.value;
+      z10NetworkMs += fetchMs;
+      z10MatchingMs += matchingMs;
+      if (scan.rainPixels) rainyTiles++;
+      for (const area of municipalities) matched.set(area.code, area);
+    }
+  }
+  const z10Done=performance.now();
+  const round=(n:number)=>Math.round(n);
+  const timingMs={z4ScanAndCandidateMatch:round(z4Done-started),z10TilePlanning:round(tilePlanDone-z4Done),z10WallClock:round(z10Done-tilePlanDone),z10NetworkCumulative:round(z10NetworkMs),z10DecodeAndMunicipalityMatchCumulative:round(z10MatchingMs),total:round(z10Done-started)};
+  return {
+    validtime: frame.validtime,
+    timingMs,
+    z4Candidates: candidates.size,
+    z10TilesChecked: entries.length,
+    z10RainyTiles: rainyTiles,
+    z10Municipalities: matched.size,
+    municipalities: [...matched.values()].sort((a, b) => a.code.localeCompare(b.code)),
+  };
+}
+
+async function main() {
+  const started = performance.now();
+  const coverage = requireCompleteNationwideN03(root);
+  const indexed = coverage.areas.map(area => ({ area, b: bbox(area) }));
+  const areaByCode = new Map(coverage.areas.map(area => [area.code, area]));
+  const n03LoadAndIndex = Math.round(performance.now() - started);
+  let previousBase: string | undefined;
+  let successfulUpdates = 0;
+  // A successful watch is not evidence of uninterrupted five-minute coverage.
+  // Keep gaps visible and fail the read-only audit rather than silently skipping them.
+  const missingBasetimes: string[] = [];
+  const observedBasetimes = new Set<string>();
+  const recordGap = (base: string) => {
+    if (observedBasetimes.has(base)) return;
+    observedBasetimes.add(base);
+    if (!previousBase) return;
+    const from = forecastTime(previousBase);
+    const to = forecastTime(base);
+    if (to <= from) return;
+    for (let t = from + FIVE_MINUTES; t < to; t += FIVE_MINUTES) {
+      const missing = new Date(t).toISOString();
+      missingBasetimes.push(missing);
+      console.error(JSON.stringify({ event: "MISSING_JMA_BASETIME", basetime: missing, nextBasetime: base, recovered: false, publication: false }));
+    }
+  };
+  const update = async () => {
+    const scanStarted = performance.now();
+    // Stop this slot before the next JMA publication window; never recover old slots.
+    const slotEnd = Math.floor(Date.now() / FIVE_MINUTES) * FIVE_MINUTES + FIVE_MINUTES + 90_000;
+    const controller = new AbortController();
+    const timer = setTimeout(() => controller.abort(new Error("JMA_SLOT_DEADLINE_EXCEEDED")), Math.max(0, slotEnd - Date.now()));
+    try {
+    // Poll only the lightweight target-time index when the expected cycle is
+    // not yet published. Never rescan old tiles or overlap an active scan.
+    const expectedBaseMs = Math.floor(Date.now() / FIVE_MINUTES) * FIVE_MINUTES;
+    const pollUntil = expectedBaseMs + 4 * 60_000;
+    let frames: JmaTargetTime[] | undefined;
+    while (!controller.signal.aborted) {
+      const checkedAt = new Date().toISOString();
+      const targets = await fetchForecastTargetTimes((input, init) =>
+        fetch(input, { ...init, signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)]) }));
+      const newestBase = targets.map(target => target.basetime).sort().at(-1);
+      console.log(JSON.stringify({ event: "JMA_TARGET_TIME_CHECK", checkedAt, expectedBase: new Date(expectedBaseMs).toISOString(), newestBase, previousBase, publication: false }));
+      if (newestBase && forecastTime(newestBase) >= expectedBaseMs && newestBase !== previousBase) {
+        frames = selectFrames(targets, Date.now());
+        break;
+      }
+      if (Date.now() + 30_000 > pollUntil) {
+        console.error(JSON.stringify({ event: "JMA_TARGET_TIME_NOT_READY", expectedBase: new Date(expectedBaseMs).toISOString(), newestBase, publication: false }));
+        return;
+      }
+      await delay(30_000, undefined, { signal: controller.signal });
+    }
+    controller.signal.throwIfAborted();
+    if (!frames) return;
+    const results = [];
+    // Two frames share the cycle budget. Await both before stopping so the next
+    // update does not overlap a failed cycle's remaining requests.
+    for (let i = 0; i < frames.length; i += 2) {
+      const batch = await Promise.allSettled(
+        frames.slice(i, i + 2).map(frame => refineFrame(frame, indexed, areaByCode, controller.signal)),
+      );
+      for (const result of batch) {
+        if (result.status === "rejected") throw result.reason;
+        results.push(result.value);
+      }
+    }
+
+    if (Date.now() - forecastTime(frames[0].basetime) >= 2 * FIVE_MINUTES) {
+      throw new Error("JMA forecast expired before the scan finished");
+    }
+    console.log(JSON.stringify({
+      mode: "READ_ONLY_Z10_REAL_JMA_N03",
+      basetime: frames[0].basetime,
+      checkedAt: new Date().toISOString(),
+      baseAgeMs: Date.now() - forecastTime(frames[0].basetime),
+      prefectures: coverage.prefectures,
+      municipalityDatasetSize: coverage.municipalities,
+      thresholdMmPerHour: 1,
+      timingMs: { n03LoadAndIndex, total: Math.round(n03LoadAndIndex + performance.now() - scanStarted) },
+      frames: results,
+      publication: false,
+      productionWrites: false,
+      blueskyPosts: false,
+    }));
+    // Record a gap only after the new cycle has actually completed. A failed
+    // cycle must not be mistaken for successful progress.
+    recordGap(frames[0].basetime);
+    previousBase = frames[0].basetime;
+    successfulUpdates++;
+    } catch (error) {
+      if (controller.signal.aborted) {
+        console.error(JSON.stringify({event:"JMA_SLOT_DEADLINE",at:new Date().toISOString(),slotEnd:new Date(slotEnd).toISOString(),elapsedMs:Math.round(performance.now()-scanStarted),reason:String(controller.signal.reason),error:String(error),publication:false}));
+      }
+      throw error;
+    } finally { clearTimeout(timer); }
+  };
+
+  if (!process.argv.includes("--watch")) return update();
+  const watchCount = Number(process.env.JMA_WATCH_SUCCESS_COUNT || "0");
+  if (!Number.isSafeInteger(watchCount) || watchCount < 0) throw new Error("Invalid watch success count");
+  while (watchCount === 0 || successfulUpdates < watchCount) {
+    try {
+      await update();
+    } catch (error) {
+      console.error(JSON.stringify({ event: "JMA_SLOT_FAILED", at: new Date().toISOString(), error: String(error), recovery: false, publication: false }));
+    }
+    if (watchCount > 0 && successfulUpdates >= watchCount) {
+      if (missingBasetimes.length) {
+        throw new Error("INCOMPLETE_FIVE_MINUTE_COVERAGE: " + missingBasetimes.join(", "));
+      }
+      return;
+    }
+    // Let JMA publish the new cycle before polling the next five-minute slot.
+    const now = Date.now();
+    const offset = 120_000;
+    await delay(FIVE_MINUTES - (now - offset) % FIVE_MINUTES);
+  }
+}
+
+main().catch(error => { console.error(error); process.exitCode = 1; });

```

### scripts/national-light-rain-jma-proof.ts

```text
diff --git a/scripts/national-light-rain-jma-proof.ts b/scripts/national-light-rain-jma-proof.ts
new file mode 100644
index 000000000..1ba8888e1
--- /dev/null
+++ b/scripts/national-light-rain-jma-proof.ts
@@ -0,0 +1,35 @@
+/** Read-only real-JMA 1mm/h proof. No DB, notification, or Bluesky calls. */
+import { fetchForecastTargetTimes } from "../lib/weather/providers/jma/targetTimes";
+import { buildJmaRainTileUrl } from "../lib/weather/providers/jma/tileUrl";
+import { scanJmaTileAtLeast1mm } from "../lib/weather/rain/lightRainProof";
+
+const tiles = [[13, 5], [14, 5], [13, 6], [14, 6], [13, 7], [14, 7]] as const;
+const stamp = (value: string) => Date.UTC(
+  Number(value.slice(0, 4)), Number(value.slice(4, 6)) - 1,
+  Number(value.slice(6, 8)), Number(value.slice(8, 10)), Number(value.slice(10, 12)),
+);
+
+async function main() {
+  const now = Date.now();
+  const frames = (await fetchForecastTargetTimes())
+    .filter(frame => stamp(frame.validtime) > now && stamp(frame.validtime) <= now + 30 * 60_000)
+    .slice(0, 6);
+  if (!frames.length) throw new Error("No fresh forecast frames: cannot claim real-data success");
+  const output = [];
+  for (const frame of frames) {
+    const perTile = await Promise.all(tiles.map(async ([x, y]) => {
+      const url = buildJmaRainTileUrl(frame, 4, x, y);
+      const response = await fetch(url, { cache: "no-store" });
+      if (!response.ok) throw new Error(`JMA tile unavailable: ${response.status} z4/${x}/${y} ${frame.validtime}`);
+      const scan = scanJmaTileAtLeast1mm(Buffer.from(await response.arrayBuffer()));
+      if (scan.unknownPixels) throw new Error(`Unrecognized JMA pixels: ${scan.unknownPixels} z4/${x}/${y} ${frame.validtime}`);
+      return { x, y, ...scan };
+    }));
+    output.push({ basetime: frame.basetime, validtime: frame.validtime, perTile,
+      rainPixels: perTile.reduce((sum, tile) => sum + tile.rainPixels, 0),
+      belowOnePixels: perTile.reduce((sum, tile) => sum + tile.belowOnePixels, 0) });
+  }
+  process.stdout.write(JSON.stringify({ mode: "read-only-jma-1mm", checkedAt: new Date().toISOString(),
+    threshold: ">=1mm/h", zoom: 4, municipalityResolution: false, publication: false, frames: output }, null, 2) + "\n");
+}
+main().catch(error => { console.error(error); process.exitCode = 1; });

```

