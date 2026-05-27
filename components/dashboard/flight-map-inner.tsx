"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap, Circle } from "react-leaflet";
import { type Drone } from "@/lib/drone-data";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default icons
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

function createDroneIcon(color: string, label: string) {
  return L.divIcon({
    className: "",
    html: `
      <div style="
        background: ${color};
        border: 2px solid rgba(255,255,255,0.8);
        border-radius: 50%;
        width: 28px;
        height: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 9px;
        font-weight: 700;
        color: white;
        font-family: monospace;
        box-shadow: 0 0 8px ${color}80;
      ">${label}</div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function createHomeIcon() {
  return L.divIcon({
    className: "",
    html: `<div style="
      background: #3b82f6;
      border: 2px solid rgba(255,255,255,0.6);
      border-radius: 3px;
      width: 14px;
      height: 14px;
      box-shadow: 0 0 4px #3b82f680;
    "/>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

function createWaypointIcon() {
  return L.divIcon({
    className: "",
    html: `<div style="
      background: #f59e0b;
      border: 2px solid rgba(255,255,255,0.5);
      border-radius: 50%;
      width: 10px;
      height: 10px;
    "/>`,
    iconSize: [10, 10],
    iconAnchor: [5, 5],
  });
}

const DRONE_COLORS: Record<string, string> = {
  "VTX-01": "#10b981",
  "VTX-02": "#3b82f6",
  "VTX-03": "#f59e0b",
  "VTX-04": "#8b5cf6",
};

function MapFocuser({ selectedId, drones }: { selectedId: string; drones: Drone[] }) {
  const map = useMap();
  useEffect(() => {
    const drone = drones.find((d) => d.id === selectedId);
    if (drone) {
      map.setView(drone.position, 13, { animate: true });
    }
  }, [selectedId, drones, map]);
  return null;
}

export default function FlightMapInner({
  drones,
  selectedId,
  onSelectDrone,
}: {
  drones: Drone[];
  selectedId: string;
  onSelectDrone: (id: string) => void;
}) {
  const center: [number, number] = [-20.74, 116.85];

  return (
    <div className="w-full h-full rounded-lg overflow-hidden border border-zinc-800">
      <MapContainer
        center={center}
        zoom={12}
        className="w-full h-full"
        style={{ background: "#18181b" }}
        zoomControl={true}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />

        <MapFocuser selectedId={selectedId} drones={drones} />

        {drones.map((drone) => {
          const color = DRONE_COLORS[drone.id] || "#64748b";
          const isActive = drone.status === "in_flight" || drone.status === "rth";
          const isSelected = drone.id === selectedId;

          // Flight path: home → waypoints → current position
          const path: [number, number][] = isActive
            ? [drone.home, ...drone.waypoints, drone.position]
            : [];

          return (
            <div key={drone.id}>
              {/* Flight path polyline */}
              {path.length > 1 && (
                <>
                  <Polyline
                    positions={[drone.home, ...drone.waypoints]}
                    pathOptions={{ color: `${color}60`, weight: 2, dashArray: "6 4" }}
                  />
                  <Polyline
                    positions={[drone.home, drone.position]}
                    pathOptions={{ color, weight: isSelected ? 2.5 : 1.5, opacity: 0.8 }}
                  />
                </>
              )}

              {/* Home marker */}
              {isActive && (
                <Marker position={drone.home} icon={createHomeIcon()}>
                  <Popup className="dark-popup">
                    <span className="text-xs font-mono">Home — {drone.id}</span>
                  </Popup>
                </Marker>
              )}

              {/* Waypoint markers */}
              {isActive &&
                drone.waypoints.map((wp, i) => (
                  <Marker key={i} position={wp} icon={createWaypointIcon()}>
                    <Popup>
                      <span className="text-xs font-mono">WP{i + 1}</span>
                    </Popup>
                  </Marker>
                ))}

              {/* Selected halo */}
              {isSelected && isActive && (
                <Circle
                  center={drone.position}
                  radius={150}
                  pathOptions={{ color, fillColor: color, fillOpacity: 0.08, weight: 1 }}
                />
              )}

              {/* Drone position marker */}
              <Marker
                position={drone.position}
                icon={createDroneIcon(isActive ? color : "#4b5563", drone.id.replace("VTX-", ""))}
                eventHandlers={{ click: () => onSelectDrone(drone.id) }}
              >
                <Popup>
                  <div className="text-xs font-mono space-y-1">
                    <p className="font-bold">{drone.id}</p>
                    <p>{drone.model}</p>
                    <p>Alt: {drone.altitude}m · {drone.groundSpeed}m/s</p>
                    <p>Bat: {Math.round(drone.battery)}%</p>
                  </div>
                </Popup>
              </Marker>
            </div>
          );
        })}
      </MapContainer>
    </div>
  );
}
