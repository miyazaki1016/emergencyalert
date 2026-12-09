import { describe, expect, it } from "vitest";
import {
  ALL_HAZARD_LAYER_IDS,
  DEFAULT_HAZARD_ENTRANCE_KIND,
  HAZARD_ENTRANCE_KINDS,
  HAZARD_LINK_ZOOM,
  hazardEntranceInitialLayers,
  hazardEntranceKind,
  hazardEntranceKindForLayers,
  hazardLayersForEmergency,
  hazardMapHref,
  matchHazardEntranceKind,
  parseHazardMapQuery,
} from "./hazardMapLink";

describe("hazardLayersForEmergency", () => {
  it("maps heavy-rain and flood warnings to flood + inland water", () => {
    expect(hazardLayersForEmergency("weather", "大雨警報")).toEqual(["flood", "inland-water"]);
    expect(hazardLayersForEmergency("weather", "大雨特別警報")).toEqual(["flood", "inland-water"]);
    expect(hazardLayersForEmergency("weather", "洪水警報")).toEqual(["flood", "inland-water"]);
    expect(hazardLayersForEmergency("weather", "レベル４大雨危険警報")).toEqual(["flood", "inland-water"]);
    expect(hazardLayersForEmergency("river_flood", "レベル３氾濫警報")).toEqual(["flood", "inland-water"]);
    expect(hazardLayersForEmergency("river_flood", "氾濫発生情報")).toEqual(["flood", "inland-water"]);
    expect(hazardLayersForEmergency("senjo_forecast", "線状降水帯直前予測")).toEqual(["flood", "inland-water"]);
  });

  it("maps storm-surge warnings to the storm-surge layer", () => {
    expect(hazardLayersForEmergency("weather", "高潮警報")).toEqual(["storm-surge"]);
    expect(hazardLayersForEmergency("weather", "レベル４高潮危険警報")).toEqual(["storm-surge"]);
  });

  it("maps tsunami warnings to the tsunami layer", () => {
    expect(hazardLayersForEmergency("tsunami", "津波警報")).toEqual(["tsunami"]);
    expect(hazardLayersForEmergency("tsunami", "大津波警報")).toEqual(["tsunami"]);
  });

  it("maps sediment alerts to all three sediment layers", () => {
    expect(hazardLayersForEmergency("sediment", "土砂災害警戒情報")).toEqual([
      "sediment-debris-flow",
      "sediment-steep-slope",
      "sediment-landslide",
    ]);
  });

  it("maps warning kinds with no matching hazard layer to no layers", () => {
    expect(hazardLayersForEmergency("weather", "暴風警報")).toEqual([]);
    expect(hazardLayersForEmergency("weather", "大雪警報")).toEqual([]);
    expect(hazardLayersForEmergency("snow_flash", "気象防災速報（短時間大雪）")).toEqual([]);
    expect(hazardLayersForEmergency("other", "不明")).toEqual([]);
  });
});

describe("hazardMapHref", () => {
  it("builds a centred hazard-map URL with the layers on", () => {
    const href = hazardMapHref([35.68123, 139.76712], ["flood", "inland-water"]);
    expect(href).toBe("/hazard-map?lat=35.68123&lng=139.76712&z=14&layers=flood%2Cinland-water");
  });

  it("uses the block-level link zoom by default", () => {
    expect(HAZARD_LINK_ZOOM).toBe(14);
    expect(hazardMapHref([43.0621, 141.3544], ["tsunami"])).toContain(`z=${HAZARD_LINK_ZOOM}`);
  });

  it("omits the layers parameter when no layer matches", () => {
    expect(hazardMapHref([35.68123, 139.76712], [])).not.toContain("layers=");
  });
});

describe("hazard entrance kinds", () => {
  it("offers the four kinds in portal order with their layer bundles", () => {
    expect(HAZARD_ENTRANCE_KINDS.map(kind => [kind.id, kind.label, kind.layers])).toEqual([
      ["flood-inland", "洪水・内水", ["flood", "inland-water"]],
      ["storm-surge", "高潮", ["storm-surge"]],
      ["tsunami", "津波", ["tsunami"]],
      ["sediment", "土砂災害", ["sediment-debris-flow", "sediment-steep-slope", "sediment-landslide"]],
    ]);
    expect(DEFAULT_HAZARD_ENTRANCE_KIND.id).toBe("flood-inland");
  });

  it("resolves a kind by id and falls back to the default for unknown ids", () => {
    expect(hazardEntranceKind("tsunami").layers).toEqual(["tsunami"]);
    expect(hazardEntranceKind("bogus").id).toBe(DEFAULT_HAZARD_ENTRANCE_KIND.id);
  });

  it("preselects the kind whose bundle matches a layers-only arrival", () => {
    expect(hazardEntranceKindForLayers(["inland-water", "flood"]).id).toBe("flood-inland");
    expect(hazardEntranceKindForLayers(["sediment-landslide", "sediment-debris-flow", "sediment-steep-slope"]).id)
      .toBe("sediment");
    expect(hazardEntranceKindForLayers(["flood"]).id).toBe("flood-inland");
    expect(hazardEntranceKindForLayers([]).id).toBe("flood-inland");
  });

  it("builds entrance links that the map query parser reads back", () => {
    for (const kind of HAZARD_ENTRANCE_KINDS) {
      const href = hazardMapHref([35.68123, 139.76712], kind.layers);
      const parsed = parseHazardMapQuery(Object.fromEntries(new URLSearchParams(href.split("?")[1])));
      expect(parsed.center).toEqual([35.68123, 139.76712]);
      expect(parsed.layers).toEqual(kind.layers);
    }
  });

  it("matches a kind only for an exact bundle, otherwise null", () => {
    expect(matchHazardEntranceKind(["storm-surge"])?.id).toBe("storm-surge");
    expect(matchHazardEntranceKind(["flood"])).toBeNull();
    expect(matchHazardEntranceKind([])).toBeNull();
    expect(matchHazardEntranceKind(ALL_HAZARD_LAYER_IDS)).toBeNull();
  });

  // Owner decision (2026-12-09): an explicitly chosen kind opens with
  // only its layers on; a place chosen on its own opens with all on.
  it("opens with only the chosen kind's layers when a kind was chosen", () => {
    expect(hazardEntranceInitialLayers("flood-inland")).toEqual(["flood", "inland-water"]);
    expect(hazardEntranceInitialLayers("storm-surge")).toEqual(["storm-surge"]);
    expect(hazardEntranceInitialLayers("tsunami")).toEqual(["tsunami"]);
    expect(hazardEntranceInitialLayers("sediment")).toEqual([
      "sediment-debris-flow",
      "sediment-steep-slope",
      "sediment-landslide",
    ]);
  });

  it("opens with every layer on when no kind was chosen", () => {
    expect(ALL_HAZARD_LAYER_IDS).toEqual([
      "flood",
      "inland-water",
      "storm-surge",
      "tsunami",
      "sediment-debris-flow",
      "sediment-steep-slope",
      "sediment-landslide",
    ]);
    expect(hazardEntranceInitialLayers(null)).toEqual(ALL_HAZARD_LAYER_IDS);
    const href = hazardMapHref([35.68123, 139.76712], hazardEntranceInitialLayers(null));
    const parsed = parseHazardMapQuery(Object.fromEntries(new URLSearchParams(href.split("?")[1])));
    expect(parsed.layers).toEqual(ALL_HAZARD_LAYER_IDS);
  });
});

describe("parseHazardMapQuery", () => {
  it("parses a full municipality link", () => {
    expect(parseHazardMapQuery({ lat: "35.68123", lng: "139.76712", z: "14", layers: "flood,inland-water" }))
      .toEqual({ center: [35.68123, 139.76712], zoom: 14, layers: ["flood", "inland-water"] });
  });

  it("round-trips the parameters hazardMapHref produces", () => {
    const href = hazardMapHref([34.69374, 135.50217], ["sediment-landslide", "sediment-debris-flow"]);
    const params = Object.fromEntries(new URLSearchParams(href.split("?")[1]));
    const parsed = parseHazardMapQuery(params);
    expect(parsed.center).toEqual([34.69374, 135.50217]);
    expect(parsed.zoom).toBe(14);
    // Layers come back in HAZARD_LAYERS order regardless of URL order.
    expect(parsed.layers).toEqual(["sediment-debris-flow", "sediment-landslide"]);
  });

  it("treats missing or out-of-range coordinates as no centre", () => {
    expect(parseHazardMapQuery({}).center).toBeNull();
    expect(parseHazardMapQuery({ lat: "35.68" }).center).toBeNull();
    expect(parseHazardMapQuery({ lat: "abc", lng: "139.76" }).center).toBeNull();
    expect(parseHazardMapQuery({ lat: "0", lng: "0" }).center).toBeNull();
    expect(parseHazardMapQuery({ lat: "51.5", lng: "139.76" }).center).toBeNull();
  });

  it("clamps zoom into the published tile range and filters unknown layers", () => {
    expect(parseHazardMapQuery({ z: "99" }).zoom).toBe(17);
    expect(parseHazardMapQuery({ z: "1" }).zoom).toBe(2);
    expect(parseHazardMapQuery({ z: "abc" }).zoom).toBeNull();
    expect(parseHazardMapQuery({ layers: "flood,bogus,flood, tsunami " }).layers)
      .toEqual(["flood", "tsunami"]);
  });
});
