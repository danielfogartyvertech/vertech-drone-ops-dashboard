"use client";

import dynamic from "next/dynamic";
import { type Drone } from "@/lib/drone-data";

// Lazy-load Leaflet to avoid SSR issues
const FlightMapInner = dynamic(() => import("./flight-map-inner"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-zinc-950 border border-zinc-800 rounded-lg">
      <span className="text-xs text-zinc-600 animate-pulse">Loading map...</span>
    </div>
  ),
});

export function FlightMap({ drones, selectedId, onSelectDrone }: {
  drones: Drone[];
  selectedId: string;
  onSelectDrone: (id: string) => void;
}) {
  return <FlightMapInner drones={drones} selectedId={selectedId} onSelectDrone={onSelectDrone} />;
}
