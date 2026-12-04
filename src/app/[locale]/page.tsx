import HomePage from "../_views/HomePage";
import { getFlag } from "@/lib/flags/flags.server";
import { INTERSECTION_MODE_FLAG } from "../../lib/flags/keys";

export default async function Page() {
  // Flags are server-only, so read it here and pass the result down.
  const intersectionModeEnabled = await getFlag(INTERSECTION_MODE_FLAG, false);
  return <HomePage intersectionModeEnabled={intersectionModeEnabled} />;
}
