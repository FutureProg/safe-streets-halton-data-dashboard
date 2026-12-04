import { useTranslation } from "react-i18next";

import { CrossroadIcon } from "@/components/CrossroadIcon";
import { Button } from "@/components/ui/button";
import { MapDataContext } from "../_state/MapDataState";

/** Turns intersection mode on or off. */
export default function IntersectionToggle() {
  const { t: translate } = useTranslation();
  const actor = MapDataContext.useActorRef();
  const on = MapDataContext.useSelector((snapshot) =>
    Boolean(snapshot.context.intersectionMode),
  );
  return (
    <Button
      variant="outline"
      size="lg"
      aria-pressed={on}
      onPress={() => actor.send({ type: "setIntersectionMode", on: !on })}
      className="bg-card hover:bg-muted aria-pressed:border-primary aria-pressed:[&_svg]:text-primary gap-1.5 shadow-xs aria-pressed:shadow-[0_0_0_1px_var(--primary)]"
    >
      <CrossroadIcon className="size-4" />
      {translate("Intersections")}
    </Button>
  );
}
