import { describe, expect, it, vi } from "vitest";
import { blueskyPostRecord, linkCasePostItems, planCasePosts, matchingCasePostVersion, type PublicationCase } from "./nationalBlueskyCasePosts";
import type { ForecastPostCandidate } from "./nationalForecastBluesky";
import { blueskyRecordKey, openBlueskySender } from "./nationalBlueskySender";

const now = Date.UTC(2026, 10, 28, 4, 26);
const iso = (time: number) => new Date(time).toISOString();
const cases: PublicationCase[] = Array.from({ length: 7 }, (_, i) => ({
  slug: `1000${i}-20261128-1300`, municipality_code: `1000${i}`, municipality: `検証市${i}`,
  prefecture: i === 6 ? "別県" : "検証県", status: "forecast", first_base: iso(now - 12_000),
}));
const candidates = cases.map((incident, i): ForecastPostCandidate => ({
  key: String(i), municipalityCode: incident.municipality_code, intensity: i === 0 ? 80 : i < 5 ? 50 : 30,
  validTime: iso(now + 15 * 60_000), text: "テスト🌧️".repeat(100),
}));

describe("case-linked Bluesky publications", () => {
  it("uses active slug links, posts every 50mm case individually, and closes the 30mm digest at the hour", () => {
    const items = linkCasePostItems(candidates, cases.filter((_, i) => i !== 4), now);
    expect(items).toHaveLength(6);
    const urgent = planCasePosts(items, now);
    expect(urgent.map(post => [post.kind, post.items.length])).toEqual([["individual", 1], ["individual", 1], ["individual", 1], ["individual", 1]]);
    const digest = planCasePosts(items, Date.UTC(2026, 10, 28, 5));
    expect(digest.map(post => [post.kind, post.items.length])).toEqual([["digest", 2]]);
    expect(digest[0].text).toContain("14:00締め");
    // Digest lines carry the prefecture name so same-named municipalities
    // in different prefectures stay distinguishable.
    expect(digest[0].text).toContain("検証県検証市5");
    expect(digest[0].text).toContain("別県検証市6");
    for (const post of [...urgent, ...digest]) {
      expect([...new Intl.Segmenter().segment(post.text)].length).toBeLessThanOrEqual(300);
      expect(blueskyPostRecord(post.text, iso(now)).facets).toHaveLength(post.items.length);
      expect(post.items.every(item => post.text.includes(`/cases/${item.slug}`))).toBe(true);
    }
    expect(planCasePosts(items, now, new Set([urgent[0].items[0].item_key]))[0].kind).toBe("individual");
  });

  it("keeps 50mm individual up to the burst limit and falls back to prefecture bundles above it", () => {
    const item = (index: number, prefecture: string) => ({
      item_key: `burst-${index}:50`, slug: `2000${index}-20261128-1300`, prefecture,
      municipality: `バースト市${index}`, intensity: 50 as const,
      forecast_time: iso(now + 15 * 60_000), due_at: iso(now),
      expires_at: iso(now + 3_600_000), source_text: "テスト",
    });
    const ten = Array.from({ length: 10 }, (_, i) => item(i, i < 5 ? "甲県" : "乙県"));
    const atLimit = planCasePosts(ten, now);
    expect(atLimit).toHaveLength(10);
    expect(atLimit.every(post => post.kind === "individual")).toBe(true);
    const eleven = [...ten, item(10, "甲県")];
    const aboveLimit = planCasePosts(eleven, now);
    expect(aboveLimit.length).toBeGreaterThan(0);
    expect(aboveLimit.every(post => post.kind === "prefecture")).toBe(true);
    expect(aboveLimit.reduce((count, post) => count + post.items.length, 0)).toBe(11);
    // The bundle title already names the prefecture, so lines stay bare.
    for (const post of aboveLimit) {
      expect(post.text).toMatch(/【アメふる 大雨予報】[甲乙]県・50 mm\/h以上/);
      expect(post.text).not.toContain("県バースト市");
    }
  });

  it("splits a long 30mm digest across posts without exceeding 300 graphemes", () => {
    const items = Array.from({ length: 12 }, (_, i) => ({
      item_key: `digest-${i}:30`, slug: `3120${i}-20261128-1300`,
      prefecture: i % 2 ? "島根県" : "鳥取県", municipality: `検証南部町${i}`,
      intensity: 30 as const, forecast_time: iso(now + 15 * 60_000),
      due_at: iso(Date.UTC(2026, 10, 28, 5)), expires_at: iso(Date.UTC(2026, 10, 28, 6)),
      source_text: "テスト",
    }));
    const digest = planCasePosts(items, Date.UTC(2026, 10, 28, 5));
    expect(digest.length).toBeGreaterThan(1);
    expect(digest.every(post => post.kind === "digest")).toBe(true);
    expect(digest.reduce((count, post) => count + post.items.length, 0)).toBe(12);
    for (const post of digest) {
      expect([...new Intl.Segmenter().segment(post.text)].length).toBeLessThanOrEqual(300);
      for (const item of post.items) {
        expect(post.text).toContain(`${item.prefecture}${item.municipality}`);
      }
    }
  });

  it("uses a stable record ID, recovers an acknowledged post and does not call create again", async () => {
    const post = planCasePosts(linkCasePostItems(candidates, cases, now), now)[0];
    const fetcher = vi.fn(async (url: string | URL) => String(url).includes("createSession")
      ? Response.json({ did: "did:plc:test", accessJwt: "fixture-only" })
      : Response.json({ uri: "at://did:plc:test/app.bsky.feed.post/fixture", value: { text: post.text, embed: {} } }));
    const send = await openBlueskySender({ identifier: "fixture.test", appPassword: "fixture-only", signal: AbortSignal.timeout(5000),
      fetcher: fetcher as typeof fetch });
    const buildVideo = vi.fn();
    expect((await send(post, "1795839960000000", buildVideo, now)).videoStatus).toBe("attached");
    expect(buildVideo).not.toHaveBeenCalled();
    expect(String(fetcher.mock.calls[1][0])).toContain(blueskyRecordKey("1795839960000000", post.id));
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("attaches a processed MP4 blob for an individual post with a scoped service token", async () => {
    const now = Date.now();
    const post = planCasePosts(linkCasePostItems([{ ...candidates[0], validTime: iso(now + 60_000) }],
      [{ ...cases[0], first_base: iso(now - 60_000) }], now), now)[0];
    const blob = { $type: "blob", ref: { $link: "mock-cid" }, mimeType: "video/mp4", size: 8 };
    const fetcher = vi.fn(async (input: string | URL, init?: RequestInit) => {
      const url = new URL(input);
      if (url.pathname.endsWith(".createSession")) {
        return Response.json({ did: "did:plc:test", accessJwt: "test-token",
          didDoc: { service: [{ id: "#atproto_pds", serviceEndpoint: "https://fixture.host.bsky.network" }] } });
      }
      if (url.pathname.endsWith(".getRecord")) return Response.json({ error: "RecordNotFound" }, { status: 404 });
      if (url.pathname.endsWith(".getServiceAuth")) {
        expect(url.searchParams.get("aud")).toBe("did:web:fixture.host.bsky.network");
        expect(url.searchParams.get("lxm")).toBe("com.atproto.repo.uploadBlob");
        return Response.json({ token: "upload-only" });
      }
      if (url.pathname.endsWith(".uploadVideo")) {
        expect(url.hostname).toBe("video.bsky.app");
        expect(new Headers(init?.headers).get("authorization")).toBe("Bearer upload-only");
        return Response.json({ jobStatus: { blob } });
      }
      expect(JSON.parse(String(init?.body)).record.embed.video).toEqual(blob);
      return Response.json({ uri: "at://did:plc:test/app.bsky.feed.post/fixture" });
    });
    const send = await openBlueskySender({ identifier: "fixture.test", appPassword: "fixture-only",
      signal: AbortSignal.timeout(5000), fetcher: fetcher as typeof fetch });
    expect(await send(post, "1795839960000000", async () => Buffer.from("mock-mp4"), now))
      .toMatchObject({ videoStatus: "attached" });
    expect(fetcher).toHaveBeenCalledTimes(5);
  });

  it("falls back to an individual text post when MP4 generation fails", async () => {
    const at = Date.now();
    const post = planCasePosts(linkCasePostItems([{ ...candidates[0], validTime: iso(at + 60_000) }],
      [{ ...cases[0], first_base: iso(at - 60_000) }], at), at)[0];
    const fetcher = vi.fn(async (url: string | URL, init?: RequestInit) => {
      if (String(url).includes("createSession")) return Response.json({ did: "did:plc:test", accessJwt: "fixture-only" });
      if (String(url).includes("getRecord")) return Response.json({ error: "RecordNotFound" }, { status: 404 });
      const payload = JSON.parse(String(init?.body));
      expect(payload.rkey).toBe(blueskyRecordKey("1795839960000000", post.id));
      expect(payload.record.embed).toBeUndefined();
      return Response.json({ uri: "at://did:plc:test/app.bsky.feed.post/fixture" });
    });
    const send = await openBlueskySender({ identifier: "fixture.test", appPassword: "fixture-only",
      signal: AbortSignal.timeout(5000), fetcher: fetcher as typeof fetch });
    expect(await send(post, "1795839960000000", async () => { throw new Error("fixture encoder failure"); }, at))
      .toMatchObject({ videoStatus: "text_fallback", uri: expect.stringMatching(/^at:/) });
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
});


describe("#506 exact case version evidence", () => {
  it("rejects stale, interrupted, wrong slug/time/tier cases and selects the edition matching the post", () => {
    const at = Date.parse("2026-12-25T07:51:00Z");
    const base = "2026-12-25T07:50:00Z";
    const valid = "2026-12-25T08:00:00Z";
    const incident = {slug:"13382-20261225-1650", municipality_code:"13382", prefecture:"東京都",
      municipality:"御蔵島村", status:"forecast" as const, first_base:base, last_base:base};
    const item = {item_key:incident.slug+":80",slug:incident.slug,prefecture:incident.prefecture,
      municipality:incident.municipality,intensity:80 as const,forecast_time:valid,
      due_at:new Date(at).toISOString(),expires_at:valid,source_text:"fixture"};
    const slot = {validTime:valid,band:"detail" as const,state:"rain" as const,tier:80 as const,
      basetime:"20261225075000",radarTile:{x:909,y:409}};
    const right = {slug:incident.slug,base_time:base,slots:[slot]};
    expect(matchingCasePostVersion(item,[incident],[right],at)).toEqual(right);
    expect(matchingCasePostVersion(item,[{...incident,status:"interrupted"}],[right],at)).toBeUndefined();
    expect(matchingCasePostVersion(item,[{...incident,last_base:"2026-12-13T03:55:00Z"}],[right],at)).toBeUndefined();
    expect(matchingCasePostVersion({...item,forecast_time:"2026-12-13T04:00:00Z"},[incident],[right],at)).toBeUndefined();
    expect(matchingCasePostVersion({...item,intensity:50},[incident],[right],at)).toBeUndefined();
    expect(matchingCasePostVersion(item,[incident],[{...right,slug:"13382-20261213-1250"}],at)).toBeUndefined();
    expect(matchingCasePostVersion(item,[incident],[{...right,slots:[{...slot,band:"extended" as const}]}],at)).toBeUndefined();
    expect(matchingCasePostVersion(item,[incident],[{...right,slots:[{...slot,validTime:"2026-12-25T08:05:00Z"}]}],at)).toBeUndefined();
  });
});
