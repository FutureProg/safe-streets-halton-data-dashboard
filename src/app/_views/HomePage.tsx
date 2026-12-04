"use client";
import BaseMap from "@/components/BaseMap";
import MenuPanel from "@/app/_views/MenuPanel";
import FilterPanels, { FilterValues } from "./FilterPanels";
import { toSearchRequest, useFilterFormValues } from "./FilterForm";
import SearchFeedback from "./SearchFeedback";
import LoadingIndicator from "./LoadingIndicator";
import LocationsCard from "./LocationsCard";
import LocationList, { useTotalIncidents } from "./LocationList";
import IncidentPanel from "./IncidentPanel";
import { MapPinIcon, SlidersHorizontalIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useContext, useEffect, useState, type ReactNode } from "react";
import { StaticValuesContext } from "../StaticValuesContext";
import { MapDataContext } from "../_state/MapDataState";
import { useTranslation } from "react-i18next";
import { useDeviceConfig } from "@/hooks/useDeviceConfig";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Button } from "@/components/ui/button";
import {
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const MapMakerCluster = dynamic(
  () => import("@/components/map/MapMarkerCluster"),
  { ssr: false },
);

const MapFocus = dynamic(() => import("@/components/map/MapFocus"), {
  ssr: false,
});

/**
 * Everything intersection mode adds to the page. The server builds this only
 * when the feature flag is on, so the flag itself never reaches the browser.
 */
export type IntersectionModeSlots = {
  modeButtons: ReactNode;
  markers: ReactNode;
  sheetPanel: ReactNode;
  cardPanel: ReactNode;
};

/** The map page. `intersectionMode` is only passed when the server allows it. */
export default function HomePage({
  intersectionMode: slots,
}: {
  intersectionMode?: IntersectionModeSlots;
}) {
  const { t: translate } = useTranslation();
  const staticValues = useContext(StaticValuesContext);
  const mapDataActor = MapDataContext.useActorRef();
  const { isTouchDevice } = useDeviceConfig();
  // Phones and tablets get the sheet layout whatever their width.
  const isSmallerScreen =
    !useMediaQuery("(min-width: 1024px)") || isTouchDevice;
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isLocationsOpen, setIsLocationsOpen] = useState(false);
  const totalIncidents = useTotalIncidents();
  const intersectionModeOn = MapDataContext.useSelector((snapshot) =>
    Boolean(snapshot.context.intersectionMode),
  );
  const showIntersections = Boolean(slots) && intersectionModeOn;

  // Escape leaves intersection mode, unless something else (a sheet or dialog)
  // already used the key.
  useEffect(() => {
    if (!showIntersections) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented)
        mapDataActor.send({ type: "setIntersectionMode", on: false });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showIntersections, mapDataActor]);

  const [formValues, setFormValues] = useFilterFormValues();
  const [incidentTypes, setIncidentTypes] = useState(() =>
    staticValues.incidentTypes.map(({ value }) => value),
  );
  const filters: FilterValues = { ...formValues, incidentTypes };
  const onFiltersChange = ({
    incidentTypes,
    ...formPatch
  }: Partial<FilterValues>) => {
    if (incidentTypes) setIncidentTypes(incidentTypes);
    setFormValues(formPatch);
  };

  useEffect(() => {
    mapDataActor.send({
      type: "filterClient",
      filters: {
        incidentTypes: staticValues.incidentTypes.map(({ value }) => value),
      },
    });
    // Show incidents straight away using the default filter values, instead
    // of waiting for the first Search. (A repeat request while loading, such
    // as from React strict mode, is ignored by the machine.)
    const params = toSearchRequest(formValues);
    if (params) mapDataActor.send({ type: "request", params, source: "auto" });
  }, []);

  return (
    <main>
      <div className="absolute inset-0 z-0">
        <BaseMap>
          {showIntersections ? slots?.markers : <MapMakerCluster />}
          <MapFocus />
        </BaseMap>
      </div>
      <div className="pointer-events-none absolute inset-x-3 inset-y-5 z-10">
        <div className="absolute left-0 flex flex-row gap-3 *:pointer-events-auto">
          <MenuPanel />
          {!isSmallerScreen ? slots?.modeButtons : null}
        </div>
        {isSmallerScreen ? (
          <>
            <div className="pointer-events-auto absolute bottom-0 left-0 max-w-full">
              {slots?.modeButtons}
            </div>
            <div className="pointer-events-auto absolute right-0 flex gap-2">
              <SheetTrigger
                isOpen={isLocationsOpen}
                onOpenChange={setIsLocationsOpen}
              >
                <Button variant="secondary" size="lg">
                  <MapPinIcon />
                  {translate("Locations")}
                </Button>
                <SheetContent side="bottom" className="max-h-[85dvh]">
                  <SheetHeader>
                    <SheetTitle>{translate("Locations")}</SheetTitle>
                    <SheetDescription>
                      {translate("IncidentCount", { count: totalIncidents })}
                      {" · "}
                      {translate("LocationsDescription")}
                    </SheetDescription>
                  </SheetHeader>
                  <div className="overflow-y-auto pb-6">
                    <LocationList onSelect={() => setIsLocationsOpen(false)} />
                  </div>
                </SheetContent>
              </SheetTrigger>
              <SheetTrigger isOpen={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <Button variant="secondary" size="lg">
                  <SlidersHorizontalIcon />
                  {translate("Filters")}
                </Button>
                <SheetContent side="bottom" className="max-h-[85dvh]">
                  <SheetHeader>
                    <SheetTitle>{translate("Filters")}</SheetTitle>
                    <SheetDescription>
                      {translate("FiltersDescription")}
                    </SheetDescription>
                  </SheetHeader>
                  <div className="overflow-y-auto px-6 pb-6">
                    <FilterPanels
                      embedded
                      values={filters}
                      onValuesChange={onFiltersChange}
                      onSearch={() => setIsSheetOpen(false)}
                    />
                  </div>
                </SheetContent>
              </SheetTrigger>
            </div>
          </>
        ) : (
          <>
            <div className="absolute inset-y-0 right-0 flex flex-col items-end gap-3 *:pointer-events-auto">
              <FilterPanels values={filters} onValuesChange={onFiltersChange} />
              <LocationsCard />
            </div>
          </>
        )}
      </div>
      {isSmallerScreen ? (
        showIntersections ? (
          slots?.sheetPanel
        ) : (
          <IncidentPanel
            variant="sheet"
            onBack={() => setIsLocationsOpen(true)}
          />
        )
      ) : (
        <div className="pointer-events-none absolute inset-x-3 bottom-5 z-10">
          {showIntersections ? (
            slots?.cardPanel
          ) : (
            <IncidentPanel variant="card" />
          )}
        </div>
      )}
      <LoadingIndicator />
      <SearchFeedback />
    </main>
  );
}
