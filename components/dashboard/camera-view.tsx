"use client";

import { cn } from "@/lib/utils";
import { type Drone } from "@/lib/drone-data";
import { useState } from "react";
import { Crosshair, Maximize2 } from "lucide-react";

// Public drone footage from Coverr/Pexels
const FALLBACK_VIDEOS = [
  "https://cdn.coverr.co/videos/coverr-drone-footage-of-a-forest-from-above-5442/1080p.mp4",
  "https://cdn.coverr.co/videos/coverr-aerial-view-of-a-coastline-3293/1080p.mp4",
];

export function CameraView({ drones }: { drones: Drone[] }) {
  const flightDrones = drones.filter((d) => d.status === "in_flight");
  const [activeIdx, setActiveIdx] = useState(0);

  if (flightDrones.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-zinc-950 border border-zinc-800 rounded-lg">
        <p className="text-zinc-600 text-sm">No drones in flight</p>
      </div>
    );
  }

  const active = flightDrones[activeIdx] || flightDrones[0];
  const videoSrc = FALLBACK_VIDEOS[activeIdx % FALLBACK_VIDEOS.length];

  return (
    <div className="relative w-full h-full rounded-lg overflow-hidden border border-zinc-800 bg-black">
      {/* Video */}
      <video
        key={videoSrc}
        src={videoSrc}
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-80"
      />

      {/* HUD overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Crosshair */}
        <div className="absolute inset-0 flex items-center justify-center">
          <Crosshair className="w-10 h-10 text-emerald-400/60 stroke-1" />
        </div>

        {/* Corner brackets */}
        <div className="absolute top-3 left-3 w-8 h-8 border-l-2 border-t-2 border-emerald-400/50 rounded-tl" />
        <div className="absolute top-3 right-3 w-8 h-8 border-r-2 border-t-2 border-emerald-400/50 rounded-tr" />
        <div className="absolute bottom-3 left-3 w-8 h-8 border-l-2 border-b-2 border-emerald-400/50 rounded-bl" />
        <div className="absolute bottom-3 right-3 w-8 h-8 border-r-2 border-b-2 border-emerald-400/50 rounded-br" />

        {/* Top HUD bar */}
        <div className="absolute top-0 left-0 right-0 px-4 py-2 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-mono text-white/90">● REC</span>
          </div>
          <span className="text-xs font-mono text-emerald-400/90">{active.id} — LIVE</span>
          <span className="text-xs font-mono text-white/70">
            HDG {active.heading}°
          </span>
        </div>

        {/* Bottom HUD bar */}
        <div className="absolute bottom-0 left-0 right-0 px-4 py-2 flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent">
          <span className="text-xs font-mono text-white/80">
            ALT <span className="text-emerald-400 font-semibold">{active.altitude}m</span>
          </span>
          <span className="text-xs font-mono text-white/80">
            SPD <span className="text-blue-400 font-semibold">{active.groundSpeed} m/s</span>
          </span>
          <span className="text-xs font-mono text-white/80">
            BAT <span className={active.battery > 30 ? "text-emerald-400 font-semibold" : "text-red-400 font-semibold"}>
              {Math.round(active.battery)}%
            </span>
          </span>
        </div>

        {/* Scan-line effect */}
        <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(0,255,0,0.01)_2px,rgba(0,255,0,0.01)_4px)]" />
      </div>

      {/* Drone tabs */}
      {flightDrones.length > 1 && (
        <div className="absolute top-10 right-3 flex flex-col gap-1 pointer-events-auto">
          {flightDrones.map((d, i) => (
            <button
              key={d.id}
              onClick={() => setActiveIdx(i)}
              className={cn(
                "text-xs px-2 py-1 rounded font-mono transition-colors",
                i === activeIdx
                  ? "bg-emerald-500/30 text-emerald-300 border border-emerald-500/40"
                  : "bg-black/50 text-zinc-400 border border-zinc-700 hover:text-white"
              )}
            >
              {d.id}
            </button>
          ))}
        </div>
      )}

      {/* Maximize hint */}
      <div className="absolute top-2 right-2 opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
        <Maximize2 className="w-4 h-4 text-white/50" />
      </div>
    </div>
  );
}
