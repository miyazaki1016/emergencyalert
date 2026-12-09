import { describe, expect, it } from "vitest";
import {
  HAZARD_ATTRIBUTION,
  HAZARD_COMMON_NOTES,
  HAZARD_LAYERS,
  HAZARD_MAX_MAP_ZOOM,
  HAZARD_SOURCE_LABEL,
  SEDIMENT_LAYER_IDS,
  SEDIMENT_NOTES,
  SEDIMENT_SOURCE_LABEL,
  hazardLayerById,
  isSedimentLayer,
  toggleHazardLayer,
  toggleSedimentLayers,
  type HazardLayerId,
} from "./hazardMapLayers";

describe("HAZARD_LAYERS", () => {
  it("contains the seven layers with unique ids", () => {
    expect(HAZARD_LAYERS.map(layer => layer.id)).toEqual([
      "flood",
      "inland-water",
      "storm-surge",
      "tsunami",
      "sediment-debris-flow",
      "sediment-steep-slope",
      "sediment-landslide",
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
    // Sediment layers (Issue #490), measured on the open-data page and
    // against live tiles on 2026-12-09.
    expect(hazardLayerById("sediment-debris-flow").tileUrl).toContain("/05_dosekiryukeikaikuiki/");
    expect(hazardLayerById("sediment-steep-slope").tileUrl).toContain("/05_kyukeishakeikaikuiki/");
    expect(hazardLayerById("sediment-landslide").tileUrl).toContain("/05_jisuberikeikaikuiki/");
  });

  it("includes the sediment layers but not the avalanche layer", () => {
    // 土砂災害警戒区域 joined in Issue #490 after the owner settled
    // the 国土数値情報 terms (non-commercial organisation). 雪崩危険箇所
    // (05_nadare…) is a separate dataset and stays out of scope.
    expect(SEDIMENT_LAYER_IDS).toEqual([
      "sediment-debris-flow",
      "sediment-steep-slope",
      "sediment-landslide",
    ]);
    for (const id of SEDIMENT_LAYER_IDS) {
      expect(isSedimentLayer(id)).toBe(true);
      expect(hazardLayerById(id).tileUrl).toContain("/05_");
    }
    expect(isSedimentLayer("flood")).toBe(false);
    for (const layer of HAZARD_LAYERS) {
      expect(layer.tileUrl).not.toContain("nadare");
    }
    const ids: string[] = HAZARD_LAYERS.map(layer => layer.id);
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

  it("carries the sediment source line naming the 国土数値情報 data and GSI's processing", () => {
    expect(SEDIMENT_SOURCE_LABEL).toContain("国土数値情報（令和７年度土砂災害警戒区域）");
    expect(SEDIMENT_SOURCE_LABEL).toContain("国土地理院が加工");
  });

  it("notes the sediment data's approximate precision and designation lag", () => {
    const notes = SEDIMENT_NOTES.join("");
    expect(notes).toContain("1/25,000〜1/50,000相当");
    expect(notes).toContain("法定の図書ではありません");
    expect(notes).toContain("時間差");
    expect(notes).toContain("根拠を示す必要がある資料には使えません");
    expect(notes).toContain("所管機関");
  });

  it("does not repeat the common notes in the sediment notes", () => {
    for (const note of SEDIMENT_NOTES) {
      expect(HAZARD_COMMON_NOTES).not.toContain(note);
      expect(note).not.toContain("色が付いていない場所も安全とは限りません");
    }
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

describe("toggleSedimentLayers", () => {
  it("switches all three sediment layers on together", () => {
    expect(toggleSedimentLayers([])).toEqual([
      "sediment-debris-flow",
      "sediment-steep-slope",
      "sediment-landslide",
    ]);
  });

  it("completes the group when only some sediment layers are on", () => {
    expect(toggleSedimentLayers(["sediment-landslide"])).toEqual([
      "sediment-debris-flow",
      "sediment-steep-slope",
      "sediment-landslide",
    ]);
  });

  it("switches all three off when all three are on", () => {
    expect(toggleSedimentLayers([...SEDIMENT_LAYER_IDS])).toEqual([]);
  });

  it("leaves non-sediment layers untouched and keeps HAZARD_LAYERS order", () => {
    expect(toggleSedimentLayers(["flood"])).toEqual([
      "flood",
      "sediment-debris-flow",
      "sediment-steep-slope",
      "sediment-landslide",
    ]);
    expect(toggleSedimentLayers(["flood", ...SEDIMENT_LAYER_IDS])).toEqual(["flood"]);
  });
});
