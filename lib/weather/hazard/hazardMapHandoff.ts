// Hand-off from the national forecast map to the hazard map
// (Issue #493): the 全国地図 caps out at zoom 9 for its rain markers,
// which is far too coarse to read inundation areas, so the hand-off
// keeps the centre the reader is looking at but lifts the zoom into
// the range where hazard tiles stay readable. URL building itself
// stays in hazardMapLink.ts — this module only adapts the national
// map's view into that builder's inputs.

import { hazardMapHref } from "./hazardMapLink";
import type { HazardLayerId } from "./hazardMapLayers";

/** Zoom the hazard map opens at when handed over from the national map. */
export const HAZARD_HANDOFF_ZOOM = 13;

/** The hazard map's own maximum zoom (see parseHazardMapQuery). */
const HAZARD_MAX_ZOOM = 17;

/** Layers the national-map hand-off opens with: the heavy-rain pair. */
const HANDOFF_LAYERS: readonly HazardLayerId[] = ["flood", "inland-water"];

/**
 * Correct a national-map zoom for the hazard map. Anything below
 * HAZARD_HANDOFF_ZOOM is lifted to it; a closer view (not reachable
 * from the national map today, whose cap is 9) is kept, rounded to a
 * whole level and clamped to the hazard map's range.
 */
export function hazardHandoffZoom(nationalMapZoom: number): number {
  if (!Number.isFinite(nationalMapZoom)) return HAZARD_HANDOFF_ZOOM;
  return Math.min(HAZARD_MAX_ZOOM, Math.max(HAZARD_HANDOFF_ZOOM, Math.round(nationalMapZoom)));
}

/** Build a /hazard-map URL from the national map's current centre and zoom. */
export function hazardHrefFromNationalMap(
  center: readonly [number, number],
  nationalMapZoom: number,
): string {
  return hazardMapHref(center, HANDOFF_LAYERS, hazardHandoffZoom(nationalMapZoom));
}
