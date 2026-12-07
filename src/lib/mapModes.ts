/** The ways the map can be browsed. Add new modes here, in display order. */
export type MapMode = "incidents" | "intersections";

/**
 * The modes offered while intersection mode is on. With the flag off the page
 * renders no mode buttons at all (see `app/[locale]/page.tsx`).
 */
export const INTERSECTION_MODES: readonly MapMode[] = [
  "incidents",
  "intersections",
];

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
