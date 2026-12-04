import { db } from "@/db/db";
import { isMissingRelation } from "@/db/common";
import { intersections } from "@/db/geo";
import type { MarkerIntersection } from "@/lib/intersectionMarkers";
import { sql } from "drizzle-orm";

/**
 * Every intersection with its position, town and road class. About 8,500 rows,
 * so the client fetches them once. Empty when the curated `geo` data is absent
 * (local and test databases).
 */
export const listIntersections = async (): Promise<MarkerIntersection[]> => {
  try {
    return await db
      .select({
        intersectionId: intersections.intersectionId,
        label: intersections.label,
        town: intersections.town,
        roadTier: intersections.roadTier,
        latitude: sql<number>`ST_Y(${intersections.geom})`,
        longitude: sql<number>`ST_X(${intersections.geom})`,
      })
      .from(intersections);
  } catch (error) {
    if (!isMissingRelation(error)) throw error;
    return [];
  }
};
