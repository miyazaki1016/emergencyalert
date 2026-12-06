import { describe, expect, it } from "vitest";
import {
  distanceKm,
  distanceToTileEdgeKm,
  layersForEmergency,
  mergeShelters,
  nearestShelters,
  parseShelterTile,
  tileBounds,
  tileFor,
  type Shelter,
} from "./shelters";

// Kiba, Koto-ku, Tokyo — the tile indices were verified against the
// live GSI shelter tiles on 2026-12-06.
const KIBA = { lat: 35.6717, lon: 139.8064 };

describe("tileFor", () => {
  it("maps Kiba to the z10 tile that actually contains it", () => {
    expect(tileFor(KIBA.lat, KIBA.lon)).toEqual({ x: 909, y: 403 });
  });

  it("tile bounds contain the point they were derived from", () => {
    const { x, y } = tileFor(KIBA.lat, KIBA.lon);
    const bounds = tileBounds(x, y);
    expect(KIBA.lat).toBeLessThan(bounds.north);
    expect(KIBA.lat).toBeGreaterThan(bounds.south);
    expect(KIBA.lon).toBeGreaterThan(bounds.west);
    expect(KIBA.lon).toBeLessThan(bounds.east);
  });
});

const feature = (name: string, lon: number, lat: number, disasters: number[], remarks?: string) => ({
  type: "Feature",
  geometry: { type: "Point", coordinates: [lon, lat] },
  properties: {
    name,
    address: `住所:${name}`,
    ...(remarks ? { remarks } : {}),
    ...Object.fromEntries(disasters.map(kind => [`disaster${kind}`, 1])),
  },
});

describe("parseShelterTile", () => {
  it("reads GSI point features with their hazard flags", () => {
    const shelters = parseShelterTile({
      features: [feature("お台場学園港陽小・中学校", 139.777247, 35.633986, [1, 2, 3, 4, 5], "洪水は２階以上")],
    });
    expect(shelters).toEqual([
      {
        name: "お台場学園港陽小・中学校",
        address: "住所:お台場学園港陽小・中学校",
        remarks: "洪水は２階以上",
        lat: 35.633986,
        lon: 139.777247,
        disasters: [1, 2, 3, 4, 5],
      },
    ]);
  });

  it("skips malformed features instead of guessing", () => {
    expect(parseShelterTile({ features: [{ geometry: { type: "Point", coordinates: [] }, properties: {} }] })).toEqual([]);
    expect(parseShelterTile(null)).toEqual([]);
    expect(parseShelterTile({})).toEqual([]);
  });
});

describe("mergeShelters", () => {
  it("folds the same place across layers and unions its flags", () => {
    const fromFlood: Shelter[] = [{ name: "A学校", address: "住所", remarks: null, lat: 35.0, lon: 139.0, disasters: [1] }];
    const fromTsunami: Shelter[] = [{ name: "A学校", address: "住所", remarks: "３階以上", lat: 35.0, lon: 139.0, disasters: [5] }];
    const merged = mergeShelters([fromFlood, fromTsunami]);
    expect(merged).toHaveLength(1);
    expect(merged[0].disasters).toEqual([1, 5]);
    expect(merged[0].remarks).toBe("３階以上");
  });
});

describe("nearestShelters", () => {
  const shelters: Shelter[] = [
    { name: "遠い避難場所", address: "", remarks: null, lat: 35.9, lon: 139.9, disasters: [1, 5] },
    { name: "近い津波のみ", address: "", remarks: null, lat: 35.68, lon: 139.81, disasters: [5] },
    { name: "近い洪水対応", address: "", remarks: null, lat: 35.675, lon: 139.805, disasters: [1] },
  ];

  it("sorts by distance and reports it", () => {
    const nearest = nearestShelters(shelters, KIBA);
    expect(nearest.map(s => s.name)).toEqual(["近い洪水対応", "近い津波のみ", "遠い避難場所"]);
    expect(nearest[0].distanceKm).toBeGreaterThan(0);
    expect(nearest[0].distanceKm).toBeLessThan(nearest[1].distanceKm);
  });

  it("filters to the hazard kinds in effect", () => {
    const floodOnly = nearestShelters(shelters, KIBA, { layers: [1] });
    expect(floodOnly.map(s => s.name)).toEqual(["近い洪水対応", "遠い避難場所"]);
  });

  it("respects the limit", () => {
    expect(nearestShelters(shelters, KIBA, { limit: 2 })).toHaveLength(2);
  });
});

describe("distanceKm / distanceToTileEdgeKm", () => {
  it("measures roughly 1km for 0.009 degrees of latitude", () => {
    const km = distanceKm(KIBA, { lat: KIBA.lat + 0.009, lon: KIBA.lon });
    expect(km).toBeGreaterThan(0.95);
    expect(km).toBeLessThan(1.05);
  });

  it("edge distance is positive and below the tile size", () => {
    const { x, y } = tileFor(KIBA.lat, KIBA.lon);
    const edge = distanceToTileEdgeKm(KIBA, x, y);
    expect(edge).toBeGreaterThan(0);
    expect(edge).toBeLessThan(40);
  });
});

describe("layersForEmergency", () => {
  it("returns null when nothing is in effect", () => {
    expect(layersForEmergency([])).toBeNull();
  });

  it("maps tsunami warnings to the tsunami layer", () => {
    expect(layersForEmergency([{ category: "tsunami", kindName: "津波警報" }])).toEqual([5]);
  });

  it("maps heavy rain to flood, sediment and inland-water layers", () => {
    expect(layersForEmergency([{ category: "heavy_rain_special", kindName: "大雨特別警報" }])).toEqual([1, 2, 7]);
  });

  it("maps sediment alerts (case #431) to the sediment layer", () => {
    expect(layersForEmergency([{ category: "sediment", kindName: "土砂災害警戒情報" }])).toEqual([2]);
  });

  it("ignores cancelled items and shelter-less kinds", () => {
    expect(layersForEmergency([{ category: "tsunami", kindName: "津波警報", cancelled: true }])).toBeNull();
    expect(layersForEmergency([{ category: "weather", kindName: "暴風警報" }])).toBeNull();
  });
});
