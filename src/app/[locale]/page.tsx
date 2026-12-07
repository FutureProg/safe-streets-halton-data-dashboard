import HomePage from "../_views/HomePage";
import IntersectionPanel from "../_views/IntersectionPanel";
import MapModes from "../_views/MapModes";
import IntersectionLayer from "../../components/map/IntersectionLayer";
import { isIntersectionModeEnabled } from "../../lib/flags/features.server";
import { INTERSECTION_MODES } from "../../lib/mapModes";

export default async function Page() {
  // Flags are server-only. With the flag off, none of intersection mode is
  // passed to the browser page, so it has nothing to show or to check.
  if (!(await isIntersectionModeEnabled())) return <HomePage />;
  return (
    <HomePage
      intersectionMode={{
        modeButtons: <MapModes modes={INTERSECTION_MODES} />,
        markers: <IntersectionLayer />,
        sheetPanel: <IntersectionPanel variant="sheet" />,
        cardPanel: <IntersectionPanel variant="card" />,
      }}
    />
  );
}
