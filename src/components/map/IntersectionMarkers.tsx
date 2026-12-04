"use client";
import L from "leaflet";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { useMap, useMapEvents } from "react-leaflet";

import { MapDataContext } from "@/app/_state/MapDataState";
import { useFilteredLocations } from "@/app/_state/useFilteredLocations";
import { useCityLabel } from "@/app/_views/LocationList";
import { useIntersections } from "@/hooks/useIntersections";
import {
  selectMarkers,
  type MapBounds,
  type MarkerIntersection,
} from "@/lib/intersectionMarkers";

const Marker = dynamic(
  () => import("react-leaflet").then((mod) => mod.Marker),
  { ssr: false },
);

const SIZE = { arterial: 18, collector: 14, local: 10, unknown: 10 } as const;

const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

const makeIcon = (
  item: MarkerIntersection,
  name: string,
  selected: boolean,
) => {
  const size = SIZE[item.roadTier];
  const tier = item.roadTier === "unknown" ? "local" : item.roadTier;
  return L.divIcon({
    html: `<button type="button" class="ix ix-${tier}${selected ? " ix-sel" : ""}" aria-pressed="${selected}" aria-label="${escapeHtml(`${item.label}, ${name}`)}"></button>`,
    className: "intersection-marker",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

const readView = (map: L.Map) => {
  const b = map.getBounds().pad(0.1);
  return {
    zoom: map.getZoom(),
    bounds: {
      south: b.getSouth(),
      west: b.getWest(),
      north: b.getNorth(),
      east: b.getEast(),
    } satisfies MapBounds,
  };
};

function IntersectionMarker({
  item,
  townLabel,
  isSelected,
  onSelect,
}: {
  item: MarkerIntersection;
  townLabel: string;
  isSelected: boolean;
  onSelect: (item: MarkerIntersection) => void;
}) {
  // Keep the icon object stable so pans and zooms don't rebuild every marker.
  const icon = useMemo(
    () => makeIcon(item, townLabel, isSelected),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [item.roadTier, item.label, townLabel, isSelected],
  );
  return (
    <Marker
      position={[item.latitude, item.longitude]}
      icon={icon}
      keyboard={false}
      zIndexOffset={isSelected ? 1000 : 0}
      eventHandlers={{ click: () => onSelect(item) }}
    />
  );
}

/** Intersection mode: markers by zoom, capped to the busiest in view. */
export default function IntersectionMarkers() {
  const map = useMap();
  const actor = MapDataContext.useActorRef();
  const cityLabel = useCityLabel();
  const intersections = useIntersections(true);
  const locations = useFilteredLocations();
  const selected = MapDataContext.useSelector(
    (snapshot) => snapshot.context.selectedIntersection,
  );
  const [view, setView] = useState(() => readView(map));
  useMapEvents({ moveend: () => setView(readView(map)) });
  useEffect(() => setView(readView(map)), [map]);

  const counts = useMemo(() => {
    const result = new Map<string, number>();
    for (const location of locations) {
      const id = location.incidents[0]?.intersectionId;
      if (location.isIntersection && id) result.set(id, location.count);
    }
    return result;
  }, [locations]);

  const markers = useMemo(() => {
    const shown = selectMarkers({
      intersections,
      zoom: view.zoom,
      bounds: view.bounds,
      counts,
    });
    // The selection stays on the map even if a zoom or the cap would drop it.
    if (
      selected &&
      !shown.some((item) => item.intersectionId === selected.intersectionId)
    )
      shown.push(selected);
    return shown;
  }, [intersections, view, counts, selected]);

  return (
    <>
      {markers.map((item) => (
        <IntersectionMarker
          key={item.intersectionId}
          item={item}
          townLabel={cityLabel(item.town)}
          isSelected={item.intersectionId === selected?.intersectionId}
          onSelect={(intersection) =>
            actor.send({ type: "selectIntersection", intersection })
          }
        />
      ))}
    </>
  );
}
