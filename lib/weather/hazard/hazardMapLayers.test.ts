import { describe, expect, it } from "vitest";
import {
  HAZARD_ATTRIBUTION,
  HAZARD_COMMON_NOTES,
  HAZARD_LAYERS,
  HAZARD_MAX_MAP_ZOOM,
  HAZARD_SOURCE_LABEL,
  hazardLayerById,
  toggleHazardLayer,
  type HazardLayerId,
} from "./hazardMapLayers";

describe("HAZARD_LAYERS", () => {
  it("contains the four PDL1.0 layers with unique ids", () => {
    expect(HAZARD_LAYERS.map(layer => layer.id)).toEqual([
      "flood",
      "inland-water",
      "storm-surge",
      "tsunami",
    ]);
    expect(new Set(HAZARD_LAYERS.map(layer => layer.id)).size).toBe(HAZARD_LAYERS.length);
  });

  it("points every layer at the portal's open-data tile host", () => {
    for (const layer of HAZARD_LAYERS) {
      expect(layer.tileUrl).toMatch(
        /^https:\/\/disaportaldata\.gsi\.go\.jp\/raster\/[a-z0-9_]+\/\{z\}\/\{x\}\/\{y\}\.png$/,
      );
      expect(layer.minZoom).toBe(2);
      expect(layer.maxZoom).toBe(17);
      expect(layer.label.length).toBeGreaterThan(0);
      expect(layer.coverageNote.length).toBeGreaterThan(0);
    }
  });

  it("uses the exact tile paths published on the portal's open-data page", () => {
    expect(hazardLayerById("flood").tileUrl).toContain("/01_flood_l2_shinsuishin_data/");
    expect(hazardLayerById("inland-water").tileUrl).toContain("/02_naisui_data/");
    expect(hazardLayerById("storm-surge").tileUrl).toContain("/03_hightide_l2_shinsuishin_data/");
    expect(hazardLayerById("tsunami").tileUrl).toContain("/04_tsunami_newlegend_data/");
  });

  it("does not include the sediment / avalanche layers that carry extra terms", () => {
    // 土砂災害警戒区域 (05_doseki…, 05_kyukeisha…, 05_jisuberi…) and
    // 雪崩危険箇所 (05_nadare…) are derived from 国土数値情報 and need
    // separate agreement to the KSJ site terms and each prefecture's
    // terms, so they stay out until the owner settles that.
    for (const layer of HAZARD_LAYERS) {
      expect(layer.tileUrl).not.toContain("/05_");
    }
    const ids: string[] = HAZARD_LAYERS.map(layer => layer.id);
    expect(ids).not.toContain("sediment");
    expect(ids).not.toContain("avalanche");
  });
});

describe("attribution and notes", () => {
  it("carries the portal attribution required by the open-data terms", () => {
    expect(HAZARD_SOURCE_LABEL).toBe("出典：ハザードマップポータルサイト");
    expect(HAZARD_ATTRIBUTION).toContain("出典：ハザードマップポータルサイト");
    expect(HAZARD_ATTRIBUTION).toContain("https://disaportal.gsi.go.jp/");
  });

  it("warns that uncoloured places are not necessarily safe", () => {
    expect(HAZARD_COMMON_NOTES.join("")).toContain("色が付いていない場所も安全とは限りません");
  });

  it("points readers to their municipality's hazard map for the latest detail", () => {
    expect(HAZARD_COMMON_NOTES.join("")).toContain("市町村のハザードマップ");
  });
});

describe("HAZARD_MAX_MAP_ZOOM", () => {
  it("matches the deepest zoom the portal publishes for the included layers", () => {
    expect(HAZARD_MAX_MAP_ZOOM).toBe(Math.max(...HAZARD_LAYERS.map(layer => layer.maxZoom)));
    expect(HAZARD_MAX_MAP_ZOOM).toBe(17);
  });

  it("is deeper than the national rain map's own ceiling of 9", () => {
    // The national map caps at municipalZoom = 9 for the rain forecast;
    // the dedicated hazard screen zooms to block level instead.
    expect(HAZARD_MAX_MAP_ZOOM).toBeGreaterThan(9);
  });
});

describe("toggleHazardLayer", () => {
  it("adds and removes a layer", () => {
    expect(toggleHazardLayer([], "flood")).toEqual(["flood"]);
    expect(toggleHazardLayer(["flood"], "flood")).toEqual([]);
  });

  it("keeps HAZARD_LAYERS order regardless of toggle order", () => {
    const active: HazardLayerId[] = toggleHazardLayer(toggleHazardLayer([], "tsunami"), "flood");
    expect(active).toEqual(["flood", "tsunami"]);
  });

  it("does not mutate the input", () => {
    const before: HazardLayerId[] = ["flood"];
    toggleHazardLayer(before, "tsunami");
    expect(before).toEqual(["flood"]);
  });
});
