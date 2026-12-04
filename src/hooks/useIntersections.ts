import { useEffect, useState } from "react";

import { searchIntersections } from "@/app/actions";
import type { MarkerIntersection } from "@/lib/intersectionMarkers";

let cached: Promise<MarkerIntersection[]> | null = null;

/** Loads the intersection list once, the first time `enabled` turns on. */
export function useIntersections(enabled: boolean): MarkerIntersection[] {
  const [items, setItems] = useState<MarkerIntersection[]>([]);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    cached ??= searchIntersections({})
      .then((response) => response.data)
      .catch((error) => {
        cached = null; // let the next toggle retry
        throw error;
      });
    cached.then(
      (data) => active && setItems(data),
      () => {},
    );
    return () => {
      active = false;
    };
  }, [enabled]);
  return items;
}
