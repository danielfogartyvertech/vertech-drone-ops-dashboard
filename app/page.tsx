"use client";

import { useState, useCallback } from "react";
import { useDroneSimulator } from "@/hooks/use-drone-simulator";
import { DroneSidebar } from "@/components/dashboard/drone-sidebar";
import { TelemetryPanel } from "@/components/dashboard/telemetry-panel";
import { CameraView } from "@/components/dashboard/camera-view";
import { FlightMap } from "@/components/dashboard/flight-map";
import { ControlsPanel } from "@/components/dashboard/controls-panel";
import { PreflightModal } from "@/components/dashboard/preflight-modal";
import { ToastContainer, type Toast } from "@/components/dashboard/toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ClipboardCheck, Activity, Radio } from "lucide-react";
import { cn } from "@/lib/utils";

let toastCounter = 0;
function makeToast(message: string, type: Toast["type"]): Toast {
  return { id: String(++toastCounter), message, type };
}

export default function DashboardPage() {
  const { drones, histories } = useDroneSimulator();
  const [selectedId, setSelectedId] = useState("VTX-01");
  const [showPreflight, setShowPreflight] = useState(false);
  const [preflightDroneId, setPreflightDroneId] = useState<string | null>(null);
  const [clearedDrones, setClearedDrones] = useState<Set<string>>(new Set());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [hudFlash, setHudFlash] = useState(false);

  const selectedDrone = drones.find((d) => d.id === selectedId) || drones[0];
  const selectedHistory = histories[selectedId] || {
    droneId: selectedId,
    batteryHistory: [],
    altitudeHistory: [],
  };

  const addToast = useCallback((message: string, type: Toast["type"]) => {
    setToasts((prev) => [...prev.slice(-3), makeToast(message, type)]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleEmergencyStop = useCallback(
    (droneId: string) => {
      addToast(`⚠ EMERGENCY STOP — ${droneId} RTH initiated`, "danger");
      setHudFlash(true);
      setTimeout(() => setHudFlash(false), 800);
      console.log(`[VTX EMERGENCY] ${droneId} — Return to Home activated`);
    },
    [addToast]
  );

  const handleOpenPreflight = (droneId: string) => {
    setPreflightDroneId(droneId);
    setShowPreflight(true);
  };

  const handlePreflightClear = (droneId: string) => {
    setClearedDrones((prev) => new Set([...prev, droneId]));
    addToast(`${droneId} — Cleared for takeoff ✓`, "success");
  };

  const preflightDrone = drones.find((d) => d.id === preflightDroneId);
  const preFlightDrones = drones.filter((d) => d.status === "pre_flight");

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Sidebar */}
      <DroneSidebar
        drones={drones}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between px-5 py-3 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur shrink-0">
          <div className="flex items-center gap-3">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-semibold text-zinc-100">
              Vertech Drone Ops
            </span>
            <span className="text-zinc-700">·</span>
            <span className="text-xs text-zinc-500 font-mono">
              Karratha Remote Ops Centre
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Radio className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-medium">LIVE</span>
            </span>
            {preFlightDrones.map((d) => (
              <Button
                key={d.id}
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={() => handleOpenPreflight(d.id)}
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                {d.id} Pre-Flight
                {clearedDrones.has(d.id) && (
                  <Badge variant="success" className="ml-1 text-xs">
                    ✓ Cleared
                  </Badge>
                )}
              </Button>
            ))}
          </div>
        </header>

        {/* Dashboard grid */}
        <div className="flex-1 overflow-hidden p-4 flex flex-col gap-4">
          {/* Top row: Camera + Map */}
          <div className="grid grid-cols-2 gap-4 flex-1 min-h-0">
            {/* Camera */}
            <div
              className={cn(
                "relative rounded-lg overflow-hidden transition-all duration-200",
                hudFlash && "ring-2 ring-red-500 shadow-lg shadow-red-900/50"
              )}
            >
              <CameraView drones={drones} />
              {hudFlash && (
                <div className="absolute inset-0 bg-red-500/15 pointer-events-none z-10 flex items-center justify-center">
                  <span className="text-red-400 font-bold text-xl tracking-[0.3em] animate-pulse">
                    EMERGENCY STOP
                  </span>
                </div>
              )}
            </div>

            {/* Map */}
            <FlightMap
              drones={drones}
              selectedId={selectedId}
              onSelectDrone={setSelectedId}
            />
          </div>

          {/* Bottom row: Telemetry + Controls */}
          <div className="grid grid-cols-3 gap-4 shrink-0" style={{ height: 220 }}>
            <TelemetryPanel drone={selectedDrone} history={selectedHistory} />
            <div className="col-span-2">
              <ControlsPanel
                drone={selectedDrone}
                onEmergencyStop={handleEmergencyStop}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Pre-flight modal */}
      {showPreflight && preflightDrone && (
        <PreflightModal
          drone={preflightDrone}
          onClose={() => setShowPreflight(false)}
          onClear={handlePreflightClear}
        />
      )}

      {/* Toast notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
