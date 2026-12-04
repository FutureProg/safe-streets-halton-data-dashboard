import type { RoadTier } from "@/db/geo";

/** Zoom at which collectors join the arterials. */
export const COLLECTOR_MIN_ZOOM = 13;
/** Zoom at which local (and unclassified) streets join. */
export const LOCAL_MIN_ZOOM = 15;
/** Most markers drawn for one view; the busiest intersections win. */
export const MAX_MARKERS = 500;

/** What the map needs to know about an intersection. */
export type MarkerIntersection = {
  intersectionId: string;
  label: string;
  town: string;
  roadTier: RoadTier;
  latitude: number;
  longitude: number;
};

export type MapBounds = {
  south: number;
  west: number;
  north: number;
  east: number;
};

/** The road classes shown at a zoom: arterials first, deeper zooms add more. */
export function tiersForZoom(zoom: number): RoadTier[] {
  if (zoom >= LOCAL_MIN_ZOOM)
    return ["arterial", "collector", "local", "unknown"];
  if (zoom >= COLLECTOR_MIN_ZOOM) return ["arterial", "collector"];
  return ["arterial"];
}

/**
 * The intersections to draw for a view: allowed road classes only, inside the
 * bounds, and when there are more than `cap`, the ones with the most incidents.
 */
export function selectMarkers({
  intersections,
  zoom,
  bounds,
  counts = new Map(),
  cap = MAX_MARKERS,
}: {
  intersections: MarkerIntersection[];
  zoom: number;
  bounds: MapBounds;
  counts?: Map<string, number>;
  cap?: number;
}): MarkerIntersection[] {
  const tiers = new Set(tiersForZoom(zoom));
  const visible = intersections.filter(
    (item) =>
      tiers.has(item.roadTier) &&
      item.latitude >= bounds.south &&
      item.latitude <= bounds.north &&
      item.longitude >= bounds.west &&
      item.longitude <= bounds.east,
  );
  if (visible.length <= cap) return visible;
  const count = (item: MarkerIntersection) =>
    counts.get(item.intersectionId) ?? 0;
  return visible
    .map((item, index) => ({ item, index }))
    .sort((a, b) => count(b.item) - count(a.item) || a.index - b.index)
    .slice(0, cap)
    .map(({ item }) => item);
}
