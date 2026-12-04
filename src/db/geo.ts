import { pgSchema, smallint, text } from "drizzle-orm/pg-core";

import { point4326 } from "./common";

/**
 * Read-only declaration of the `geo` schema owned by FutureProg/open-data-sync.
 * It lives outside `schema.ts` so drizzle-kit never creates or migrates it, and
 * the schema is absent from local and test databases (see `isMissingRelation`).
 */
export const geo = pgSchema("geo");

export const ROAD_TIERS = [
  "arterial",
  "collector",
  "local",
  "unknown",
] as const;

/** Biggest road meeting at an intersection. `unknown` ranks with `local`. */
export type RoadTier = (typeof ROAD_TIERS)[number];

/** Intersections derived from the municipalities' road networks. */
export const intersections = geo
  .materializedView("intersections", {
    intersectionId: text("intersection_id").notNull(),
    label: text("label").notNull(),
    geom: point4326("geom").notNull(),
    town: text("town").notNull(),
    streetNames: text("street_names").array().notNull(),
    roadTier: text("road_tier", { enum: ROAD_TIERS }).notNull(),
    roadTierRank: smallint("road_tier_rank").notNull(),
  })
  .existing();
