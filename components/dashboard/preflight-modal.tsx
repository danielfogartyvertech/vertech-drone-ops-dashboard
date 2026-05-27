"use client";

import { useState } from "react";
import { type Drone, PREFLIGHT_CHECKLIST } from "@/lib/drone-data";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CheckCircle2, Circle, X, ShieldCheck } from "lucide-react";

export function PreflightModal({
  drone,
  onClose,
  onClear,
}: {
  drone: Drone;
  onClose: () => void;
  onClear: (droneId: string) => void;
}) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const total = PREFLIGHT_CHECKLIST.length;
  const done = Object.values(checked).filter(Boolean).length;
  const allClear = done === total;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl w-full max-w-md shadow-2xl mx-4">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Pre-Flight Checklist</h2>
            <p className="text-xs text-zinc-500 mt-0.5">{drone.id} · {drone.model}</p>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-600 hover:text-zinc-400 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress bar */}
        <div className="px-5 py-3 border-b border-zinc-800">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-zinc-500">{done}/{total} items cleared</span>
            <span className={cn("text-xs font-medium", allClear ? "text-emerald-400" : "text-zinc-500")}>
              {Math.round((done / total) * 100)}%
            </span>
          </div>
          <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-300",
                allClear ? "bg-emerald-500" : "bg-blue-500"
              )}
              style={{ width: `${(done / total) * 100}%` }}
            />
          </div>
        </div>

        {/* Checklist */}
        <div className="px-5 py-3 space-y-0.5 max-h-80 overflow-y-auto">
          {PREFLIGHT_CHECKLIST.map((item) => {
            const isChecked = checked[item.id] === true;
            return (
              <button
                key={item.id}
                onClick={() =>
                  setChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                }
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-left transition-colors",
                  isChecked
                    ? "bg-emerald-500/10 hover:bg-emerald-500/15"
                    : "hover:bg-zinc-900"
                )}
              >
                {isChecked ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-zinc-600 shrink-0" />
                )}
                <span
                  className={cn(
                    "text-sm",
                    isChecked ? "text-zinc-400 line-through" : "text-zinc-200"
                  )}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-zinc-800 flex items-center justify-between gap-3">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={allClear ? "primary" : "default"}
            size="md"
            disabled={!allClear}
            onClick={() => {
              if (allClear) {
                onClear(drone.id);
                onClose();
              }
            }}
            className={cn(
              "gap-2",
              !allClear && "opacity-40"
            )}
          >
            <ShieldCheck className="w-4 h-4" />
            Cleared for Takeoff
          </Button>
        </div>
      </div>
    </div>
  );
}
