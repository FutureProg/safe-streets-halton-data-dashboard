"use client";
import dynamic from "next/dynamic";

const IntersectionMarkers = dynamic(() => import("./IntersectionMarkers"), {
  ssr: false,
});

/** Lets the server page place the markers; Leaflet only loads in the browser. */
export default function IntersectionLayer() {
  return <IntersectionMarkers />;
}
