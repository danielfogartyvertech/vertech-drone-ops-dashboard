"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { type Drone, type NearbyTraffic, NEARBY_TRAFFIC } from "@/lib/drone-data";
import { formatDuration } from "@/lib/utils";
import { Battery, Signal, Timer, AlertTriangle } from "lucide-react";

const STATUS_LABELS: Record<string, { label: string; variant: "success" | "warning" | "muted" | "danger" }> = {
  in_flight: { label: "In Flight", variant: "success" },
  pre_flight: { label: "Pre-Flight", variant: "warning" },
  idle: { label: "Idle", variant: "muted" },
  rth: { label: "RTH", variant: "danger" },
};

function SignalBars({ value }: { value: number }) {
  return (
    <span className="flex items-end gap-0.5 h-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={cn(
            "w-1 rounded-sm transition-colors",
            i <= value ? "bg-emerald-400" : "bg-zinc-700"
          )}
          style={{ height: `${40 + i * 12}%` }}
        />
      ))}
    </span>
  );
}

function BatteryIcon({ level }: { level: number }) {
  const color = level > 50 ? "text-emerald-400" : level > 20 ? "text-amber-400" : "text-red-400";
  return <Battery className={cn("w-3.5 h-3.5", color)} />;
}

export function DroneSidebar({
  drones,
  selectedId,
  onSelect,
}: {
  drones: Drone[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <aside className="flex flex-col h-full bg-zinc-950 border-r border-zinc-800 w-72 shrink-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <h2 className="text-sm font-semibold text-zinc-100 tracking-wide uppercase">Drone Fleet</h2>
        </div>
        <p className="text-xs text-zinc-500 mt-0.5">Vertech Operations · Karratha WA</p>
      </div>

      {/* Fleet list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        <p className="text-xs font-medium text-zinc-500 px-2 pt-1 pb-1 uppercase tracking-wider">Your Fleet</p>
        {drones.map((drone) => {
          const st = STATUS_LABELS[drone.status];
          const isSelected = drone.id === selectedId;
          return (
            <button
              key={drone.id}
              onClick={() => onSelect(drone.id)}
              className={cn(
                "w-full text-left px-3 py-2.5 rounded-md transition-colors group",
                isSelected
                  ? "bg-zinc-800 border border-zinc-700"
                  : "hover:bg-zinc-900 border border-transparent"
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={cn("text-sm font-semibold", isSelected ? "text-white" : "text-zinc-200")}>
                  {drone.id}
                </span>
                <Badge variant={st.variant}>{st.label}</Badge>
              </div>
              <p className="text-xs text-zinc-500 mb-2">{drone.model}</p>
              {drone.status === "in_flight" || drone.status === "rth" ? (
                <div className="flex items-center gap-3 text-xs text-zinc-400">
                  <span className="flex items-center gap-1">
                    <BatteryIcon level={drone.battery} />
                    {Math.round(drone.battery)}%
                  </span>
                  <span className="flex items-center gap-1">
                    <SignalBars value={drone.signal} />
                  </span>
                  <span className="flex items-center gap-1">
                    <Timer className="w-3 h-3" />
                    {formatDuration(drone.flightTimeSec)}
                  </span>
                </div>
              ) : (
                <p className="text-xs text-zinc-600">Pilot: {drone.pilot}</p>
              )}
            </button>
          );
        })}

        {/* Nearby traffic */}
        <div className="mt-4">
          <p className="text-xs font-medium text-zinc-500 px-2 py-1 uppercase tracking-wider flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-amber-500" />
            Nearby Traffic
          </p>
          {NEARBY_TRAFFIC.map((t) => (
            <div key={t.id} className="px-3 py-2 rounded-md opacity-70 cursor-default">
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-xs font-medium text-zinc-300">{t.id}</span>
                <span className="text-xs text-amber-400">{t.distance}km</span>
              </div>
              <p className="text-xs text-zinc-500">{t.operator}</p>
              <p className="text-xs text-zinc-600">{t.type} · {t.altitude}m</p>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
