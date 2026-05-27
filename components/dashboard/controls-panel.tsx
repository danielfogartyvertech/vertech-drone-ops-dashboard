"use client";

import { useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { type Drone } from "@/lib/drone-data";
import { AlertOctagon, Radio, ChevronDown } from "lucide-react";

type FlightMode = "Manual" | "Auto" | "RTH";

export function ControlsPanel({
  drone,
  onEmergencyStop,
}: {
  drone: Drone;
  onEmergencyStop: (id: string) => void;
}) {
  const [mode, setMode] = useState<FlightMode>("Auto");
  const [throttle, setThrottle] = useState(65);
  const [joystick, setJoystick] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const joystickRef = useRef<HTMLDivElement>(null);

  const RADIUS = 48;
  const CENTER = 52;

  function handleJoystickMove(e: React.MouseEvent) {
    if (!isDragging || !joystickRef.current) return;
    const rect = joystickRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > RADIUS) {
      dx = (dx / dist) * RADIUS;
      dy = (dy / dist) * RADIUS;
    }
    setJoystick({ x: dx, y: dy });
  }

  function releaseJoystick() {
    setIsDragging(false);
    setJoystick({ x: 0, y: 0 });
  }

  const modes: FlightMode[] = ["Manual", "Auto", "RTH"];

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <span className="text-xs font-semibold text-zinc-300 uppercase tracking-wide">
          Controls — {drone.id}
        </span>
        <div className="flex items-center gap-1">
          <Radio className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-xs text-zinc-500">Ch. 8 · {drone.signal}/5</span>
        </div>
      </CardHeader>
      <CardContent className="p-3">
        <div className="flex flex-wrap items-start gap-4">
          {/* Virtual Joystick */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-xs text-zinc-500 mb-1">Attitude</span>
            <div
              ref={joystickRef}
              className="relative w-28 h-28 rounded-full bg-zinc-800 border border-zinc-700 cursor-crosshair select-none"
              style={{ touchAction: "none" }}
              onMouseDown={() => setIsDragging(true)}
              onMouseMove={handleJoystickMove}
              onMouseUp={releaseJoystick}
              onMouseLeave={releaseJoystick}
            >
              {/* Grid lines */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-full h-px bg-zinc-700/50" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-full w-px bg-zinc-700/50" />
              </div>
              {/* Thumb */}
              <div
                className="absolute w-7 h-7 rounded-full bg-zinc-600 border-2 border-zinc-500 shadow-lg transition-none"
                style={{
                  left: CENTER + joystick.x - 14,
                  top: CENTER + joystick.y - 14,
                }}
              />
            </div>
            <p className="text-xs font-mono text-zinc-600 mt-1">
              X:{(joystick.x / RADIUS * 100).toFixed(0).padStart(4)} Y:{(joystick.y / RADIUS * -100).toFixed(0).padStart(4)}
            </p>
          </div>

          {/* Throttle slider */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-xs text-zinc-500 mb-1">Throttle</span>
            <div className="relative h-28 w-8 flex items-center justify-center">
              <div className="h-full w-2 bg-zinc-800 rounded-full border border-zinc-700 relative">
                <div
                  className="absolute bottom-0 left-0 right-0 rounded-full bg-gradient-to-t from-blue-600 to-blue-400 transition-all"
                  style={{ height: `${throttle}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={throttle}
                onChange={(e) => setThrottle(Number(e.target.value))}
                className="absolute h-full w-8 opacity-0 cursor-pointer"
                style={{ writingMode: "vertical-lr", direction: "rtl" }}
              />
            </div>
            <p className="text-xs font-mono text-zinc-400">{throttle}%</p>
          </div>

          {/* Mode & E-Stop */}
          <div className="flex flex-col gap-3 flex-1 min-w-32">
            <div>
              <span className="text-xs text-zinc-500 block mb-1.5">Flight Mode</span>
              <div className="flex gap-1">
                {modes.map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      setMode(m);
                      console.log(`[VTX] Mode change → ${m} on ${drone.id}`);
                    }}
                    className={cn(
                      "flex-1 py-1.5 text-xs rounded font-medium transition-colors",
                      mode === m
                        ? "bg-blue-600/40 text-blue-300 border border-blue-500/50"
                        : "bg-zinc-800 text-zinc-500 border border-zinc-700 hover:text-zinc-300"
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Radio channel */}
            <div className="flex items-center justify-between text-xs text-zinc-500 bg-zinc-900 rounded px-3 py-2 border border-zinc-800">
              <span className="flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5" />
                Channel
              </span>
              <span className="font-mono text-zinc-300">CH-08</span>
            </div>

            {/* Emergency Stop */}
            <Button
              variant="danger"
              size="sm"
              className="w-full gap-2 font-bold tracking-wide"
              onClick={() => {
                onEmergencyStop(drone.id);
                console.log(`[VTX] EMERGENCY STOP triggered on ${drone.id}`);
              }}
            >
              <AlertOctagon className="w-4 h-4" />
              EMERGENCY STOP
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
