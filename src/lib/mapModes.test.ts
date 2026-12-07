import { describe, expect, test } from "vite-plus/test";
import { modeAfterKey } from "./mapModes";

describe("modeAfterKey", () => {
  const modes = ["incidents", "intersections"] as const;

  test("moves forward with the right and down arrows", () => {
    expect(modeAfterKey(modes, "incidents", "ArrowRight")).toBe(
      "intersections",
    );
    expect(modeAfterKey(modes, "incidents", "ArrowDown")).toBe("intersections");
  });

  test("moves back with the left and up arrows", () => {
    expect(modeAfterKey(modes, "intersections", "ArrowLeft")).toBe("incidents");
    expect(modeAfterKey(modes, "intersections", "ArrowUp")).toBe("incidents");
  });

  test("wraps around at either end", () => {
    expect(modeAfterKey(modes, "intersections", "ArrowRight")).toBe(
      "incidents",
    );
    expect(modeAfterKey(modes, "incidents", "ArrowLeft")).toBe("intersections");
  });

  test("jumps to the ends with Home and End", () => {
    expect(modeAfterKey(modes, "intersections", "Home")).toBe("incidents");
    expect(modeAfterKey(modes, "incidents", "End")).toBe("intersections");
  });

  test("ignores other keys", () => {
    expect(modeAfterKey(modes, "incidents", "a")).toBeNull();
  });
});
