"use client";
import { XIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MapDataContext } from "../_state/MapDataState";
import { useCityLabel } from "./LocationList";

/**
 * The selected intersection: its name and municipality. The body is left for
 * the incident list and trend graph. A card at the bottom centre on desktop,
 * a bottom sheet on phones.
 */
export default function IntersectionPanel({
  variant,
}: {
  variant: "card" | "sheet";
}) {
  const { t: translate } = useTranslation();
  const cityLabel = useCityLabel();
  const actor = MapDataContext.useActorRef();
  const intersection = MapDataContext.useSelector(
    (snapshot) => snapshot.context.selectedIntersection,
  );
  if (!intersection) return null;
  return (
    <Card
      role="region"
      aria-label={intersection.label}
      className={
        variant === "sheet"
          ? "pointer-events-auto fixed inset-x-0 bottom-0 z-20 rounded-b-none px-6 pt-4 pb-6 shadow-lg"
          : "pointer-events-auto absolute bottom-0 left-1/2 w-[520px] -translate-x-1/2 px-4"
      }
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <h2 className="m-0 text-sm font-medium">{intersection.label}</h2>
          <span className="text-muted-foreground">
            {cityLabel(intersection.town)}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={translate("CloseIntersection")}
          onPress={() => actor.send({ type: "clearIntersection" })}
        >
          <XIcon />
        </Button>
      </div>
    </Card>
  );
}
