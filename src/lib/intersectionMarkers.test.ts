import { describe, expect, test } from "vite-plus/test";
import {
  COLLECTOR_MIN_ZOOM,
  LOCAL_MIN_ZOOM,
  MAX_MARKERS,
  selectMarkers,
  tiersForZoom,
  type MarkerIntersection,
} from "./intersectionMarkers";

const make = (
  id: string,
  roadTier: MarkerIntersection["roadTier"],
  lat = 43.5,
  lng = -79.8,
): MarkerIntersection => ({
  intersectionId: id,
  label: id,
  town: "Burlington",
  roadTier,
  latitude: lat,
  longitude: lng,
});

const WORLD = { south: 40, west: -90, north: 50, east: -70 };

describe("tiersForZoom", () => {
  test("zoomed out shows arterials only", () => {
    expect(tiersForZoom(10)).toEqual(["arterial"]);
    expect(tiersForZoom(COLLECTOR_MIN_ZOOM - 0.25)).toEqual(["arterial"]);
  });

  test("collectors join from their threshold", () => {
    expect(tiersForZoom(COLLECTOR_MIN_ZOOM)).toEqual(["arterial", "collector"]);
    expect(tiersForZoom(LOCAL_MIN_ZOOM - 0.25)).toEqual([
      "arterial",
      "collector",
    ]);
  });

  test("local and unknown streets join at the closest zoom", () => {
    expect(tiersForZoom(LOCAL_MIN_ZOOM)).toEqual([
      "arterial",
      "collector",
      "local",
      "unknown",
    ]);
  });
});

describe("selectMarkers", () => {
  const all = [
    make("a", "arterial"),
    make("c", "collector"),
    make("l", "local"),
    make("u", "unknown"),
  ];

  test("keeps only the tiers allowed at the zoom", () => {
    const ids = (zoom: number) =>
      selectMarkers({ intersections: all, zoom, bounds: WORLD }).map(
        (item) => item.intersectionId,
      );
    expect(ids(10)).toEqual(["a"]);
    expect(ids(COLLECTOR_MIN_ZOOM)).toEqual(["a", "c"]);
    expect(ids(LOCAL_MIN_ZOOM)).toEqual(["a", "c", "l", "u"]);
  });

  test("drops intersections outside the view", () => {
    const far = make("far", "arterial", 44.5, -79.8);
    const result = selectMarkers({
      intersections: [make("near", "arterial"), far],
      zoom: 12,
      bounds: { south: 43, west: -80, north: 44, east: -79 },
    });
    expect(result.map((item) => item.intersectionId)).toEqual(["near"]);
  });

  test("over the cap, keeps the ones with the most incidents", () => {
    const many = Array.from({ length: 5 }, (_, i) => make(`i${i}`, "arterial"));
    const counts = new Map([
      ["i0", 1],
      ["i1", 9],
      ["i2", 4],
      ["i3", 0],
      ["i4", 7],
    ]);
    const result = selectMarkers({
      intersections: many,
      zoom: 12,
      bounds: WORLD,
      counts,
      cap: 3,
    });
    expect(result.map((item) => item.intersectionId)).toEqual([
      "i1",
      "i4",
      "i2",
    ]);
  });

  test("ties keep a stable order and the default cap applies", () => {
    const many = Array.from({ length: MAX_MARKERS + 10 }, (_, i) =>
      make(`i${String(i).padStart(4, "0")}`, "arterial"),
    );
    const result = selectMarkers({
      intersections: many,
      zoom: 12,
      bounds: WORLD,
    });
    expect(result).toHaveLength(MAX_MARKERS);
    expect(result[0].intersectionId).toBe("i0000");
  });
});
