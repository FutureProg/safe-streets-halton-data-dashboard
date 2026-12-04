import HomePage from "../_views/HomePage";
import IntersectionPanel from "../_views/IntersectionPanel";
import MapModes from "../_views/MapModes";
import IntersectionLayer from "../../components/map/IntersectionLayer";
import { getFlag } from "@/lib/flags/flags.server";
import { availableModes } from "../../lib/mapModes";
import { INTERSECTION_MODE_FLAG } from "../../lib/flags/keys";

export default async function Page() {
  // Flags are server-only. With the flag off, none of intersection mode is
  // passed to the browser page, so it has nothing to show or to check.
  if (!(await getFlag(INTERSECTION_MODE_FLAG, false))) return <HomePage />;
  return (
    <HomePage
      intersectionMode={{
        modeButtons: <MapModes modes={availableModes(true)} />,
        markers: <IntersectionLayer />,
        sheetPanel: <IntersectionPanel variant="sheet" />,
        cardPanel: <IntersectionPanel variant="card" />,
      }}
    />
  );
}
