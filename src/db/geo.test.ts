import { getViewSelectedFields } from "drizzle-orm";
import { describe, expect, test } from "vite-plus/test";

import { intersections } from "./geo";

describe("geo.intersections declaration", () => {
  const fields = getViewSelectedFields(intersections);

  test("declares town, street names, road tier and rank", () => {
    expect(fields.town.name).toBe("town");
    expect(fields.town.notNull).toBe(true);
    expect(fields.streetNames.name).toBe("street_names");
    expect(fields.streetNames.dataType).toBe("array");
    expect(fields.streetNames.notNull).toBe(true);
    expect(fields.roadTier.name).toBe("road_tier");
    expect(fields.roadTier.enumValues).toEqual([
      "arterial",
      "collector",
      "local",
      "unknown",
    ]);
    expect(fields.roadTierRank.name).toBe("road_tier_rank");
    expect(fields.roadTierRank.notNull).toBe(true);
  });
});
