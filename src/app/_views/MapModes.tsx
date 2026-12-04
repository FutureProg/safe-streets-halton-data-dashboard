"use client";
import { MapPinIcon } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { CrossroadIcon } from "@/components/CrossroadIcon";
import { ModeButton } from "@/components/ModeButton";
import { modeAfterKey, type MapMode } from "@/lib/mapModes";
import { MapDataContext } from "../_state/MapDataState";

const MODE_ICONS: Record<MapMode, ReactNode> = {
  incidents: <MapPinIcon aria-hidden />,
  intersections: <CrossroadIcon />,
};

const MODE_LABELS: Record<MapMode, string> = {
  incidents: "Incidents",
  intersections: "Intersections",
};

/**
 * The row of mode buttons. Built from a list so more modes can be added; the
 * row scrolls sideways, with no visible scrollbar, when it doesn't fit.
 */
export default function MapModes({ modes }: { modes: readonly MapMode[] }) {
  const { t: translate } = useTranslation();
  const actor = MapDataContext.useActorRef();
  const intersectionMode = MapDataContext.useSelector((snapshot) =>
    Boolean(snapshot.context.intersectionMode),
  );
  const current: MapMode = intersectionMode ? "intersections" : "incidents";
  const buttons = useRef(new Map<MapMode, HTMLButtonElement>());

  const choose = (mode: MapMode) =>
    actor.send({ type: "setIntersectionMode", on: mode === "intersections" });

  if (modes.length === 0) return null;
  return (
    <div
      role="group"
      aria-label={translate("MapModes")}
      className="flex max-w-full [scrollbar-width:none] gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden"
    >
      {modes.map((mode) => (
        <ModeButton
          key={mode}
          icon={MODE_ICONS[mode]}
          label={translate(MODE_LABELS[mode])}
          active={mode === current}
          onSelect={() => choose(mode)}
          buttonRef={(node) => {
            if (node) buttons.current.set(mode, node);
            else buttons.current.delete(mode);
          }}
          onKeyDown={(event) => {
            const next = modeAfterKey(modes, mode, event.key);
            if (!next) return;
            event.preventDefault();
            // Arrow keys move the mode, and focus follows it.
            if (next !== current) choose(next);
            buttons.current.get(next)?.focus();
          }}
        />
      ))}
    </div>
  );
}
