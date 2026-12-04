/** The ways the map can be browsed. Add new modes here, in display order. */
export type MapMode = "incidents" | "intersections";

/**
 * The modes to offer. Intersection mode is behind a feature flag; with it off
 * there are no mode buttons at all and the map is as it always was.
 */
export function availableModes(intersectionModeEnabled: boolean): MapMode[] {
  return intersectionModeEnabled ? ["incidents", "intersections"] : [];
}

/**
 * The mode an arrow, Home or End key moves to, wrapping at the ends. Null for
 * any other key.
 */
export function modeAfterKey(
  modes: readonly MapMode[],
  current: MapMode,
  key: string,
): MapMode | null {
  const index = modes.indexOf(current);
  if (index < 0 || modes.length === 0) return null;
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return modes[(index + 1) % modes.length];
    case "ArrowLeft":
    case "ArrowUp":
      return modes[(index - 1 + modes.length) % modes.length];
    case "Home":
      return modes[0];
    case "End":
      return modes[modes.length - 1];
    default:
      return null;
  }
}
