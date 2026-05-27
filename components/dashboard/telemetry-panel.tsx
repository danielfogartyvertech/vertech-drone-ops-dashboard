"use client";

import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { type Drone } from "@/lib/drone-data";
import { type TelemetryHistory } from "@/hooks/use-drone-simulator";
import { formatDuration } from "@/lib/utils";
import { Battery, Wifi, Mountain, Zap, Clock, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts";

function StatRow({
  icon,
  label,
  value,
  unit,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  unit?: string;
  color?: string;
}) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0">
      <div className="flex items-center gap-2 text-zinc-500">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <span className={cn("text-sm font-mono font-semibold", color || "text-zinc-100")}>
        {value}{unit && <span className="text-xs text-zinc-500 ml-1 font-normal">{unit}</span>}
      </span>
    </div>
  );
}

function SignalStrength({ value }: { value: number }) {
  return (
    <div className="flex items-end gap-0.5 h-5">
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={cn(
            "w-2 rounded-sm",
            i <= value ? "bg-emerald-400" : "bg-zinc-700"
          )}
          style={{ height: `${30 + i * 14}%` }}
        />
      ))}
    </div>
  );
}

export function TelemetryPanel({
  drone,
  history,
}: {
  drone: Drone;
  history: TelemetryHistory;
}) {
  const battColor =
    drone.battery > 50
      ? "text-emerald-400"
      : drone.battery > 20
      ? "text-amber-400"
      : "text-red-400";

  const sparkData = history.batteryHistory.map((v, i) => ({ i, v }));

  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <span className="text-xs font-semibold text-zinc-300 uppercase tracking-wide">
          Telemetry — {drone.id}
        </span>
      </CardHeader>
      <CardContent className="flex-1 p-3 space-y-0">
        <StatRow
          icon={<Battery className="w-3.5 h-3.5" />}
          label="Battery"
          value={`${Math.round(drone.battery)}%`}
          color={battColor}
        />
        <StatRow
          icon={<Wifi className="w-3.5 h-3.5" />}
          label="Signal"
          value={
            <div className="flex items-center gap-2">
              <SignalStrength value={drone.signal} />
              <span className="text-xs text-zinc-400">{drone.signal}/5</span>
            </div>
          }
        />
        <StatRow
          icon={<Mountain className="w-3.5 h-3.5" />}
          label="Altitude"
          value={drone.altitude}
          unit="m"
        />
        <StatRow
          icon={<Zap className="w-3.5 h-3.5" />}
          label="Ground Speed"
          value={drone.groundSpeed}
          unit="m/s"
        />
        <StatRow
          icon={<MapPin className="w-3.5 h-3.5" />}
          label="GPS Fix"
          value={drone.gpsFix}
          color={drone.gpsFix === "3D" ? "text-emerald-400" : drone.gpsFix === "2D" ? "text-amber-400" : "text-red-400"}
        />
        <StatRow
          icon={<Clock className="w-3.5 h-3.5" />}
          label="Flight Time"
          value={formatDuration(drone.flightTimeSec)}
        />

        {/* Battery sparkline */}
        {sparkData.length > 2 && (
          <div className="mt-3 pt-3 border-t border-zinc-800">
            <p className="text-xs text-zinc-500 mb-2">Battery (60s)</p>
            <div className="h-14">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sparkData}>
                  <Line
                    type="monotone"
                    dataKey="v"
                    stroke={drone.battery > 50 ? "#34d399" : drone.battery > 20 ? "#fbbf24" : "#f87171"}
                    strokeWidth={1.5}
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Tooltip
                    contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", fontSize: 11 }}
                    formatter={(v) => [`${Number(v).toFixed(1)}%`, "Battery"]}
                    labelFormatter={() => ""}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
