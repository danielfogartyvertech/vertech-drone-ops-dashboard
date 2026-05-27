"use client";

import { useState, useEffect, useRef } from "react";
import { INITIAL_DRONES, type Drone } from "@/lib/drone-data";

const MAX_HISTORY = 60;

export type TelemetryHistory = {
  droneId: string;
  batteryHistory: number[];
  altitudeHistory: number[];
};

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function jitter(base: number, delta: number) {
  return base + (Math.random() - 0.5) * 2 * delta;
}

function nextPosition(pos: [number, number], heading: number, speed: number): [number, number] {
  // Move slightly along heading direction
  const dist = (speed * 0.001) / 111.32; // rough degrees
  const rad = (heading * Math.PI) / 180;
  return [
    pos[0] + Math.cos(rad) * dist * 0.2,
    pos[1] + Math.sin(rad) * dist * 0.2,
  ];
}

export function useDroneSimulator() {
  const [drones, setDrones] = useState<Drone[]>(() =>
    INITIAL_DRONES.map((d) => ({ ...d }))
  );
  const [histories, setHistories] = useState<Record<string, TelemetryHistory>>(
    () =>
      Object.fromEntries(
        INITIAL_DRONES.map((d) => [
          d.id,
          { droneId: d.id, batteryHistory: [d.battery], altitudeHistory: [d.altitude] },
        ])
      )
  );
  const tickRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      tickRef.current += 1;
      setDrones((prev) =>
        prev.map((drone) => {
          if (drone.status !== "in_flight") return drone;

          const battery = clamp(drone.battery - 0.015 + Math.random() * 0.01, 0, 100);
          const altitude = clamp(jitter(drone.altitude, 2), 10, 400);
          const groundSpeed = clamp(jitter(drone.groundSpeed, 1), 0, 60);
          const signal = clamp(Math.round(jitter(drone.signal, 0.3)), 0, 5);
          const heading = (drone.heading + jitter(0, 5) + 360) % 360;
          const position = nextPosition(drone.position, heading, groundSpeed);

          return {
            ...drone,
            battery: Math.round(battery * 10) / 10,
            altitude: Math.round(altitude),
            groundSpeed: Math.round(groundSpeed * 10) / 10,
            flightTimeSec: drone.flightTimeSec + 1,
            signal,
            heading: Math.round(heading),
            position,
          };
        })
      );

      setHistories((prev) => {
        const next = { ...prev };
        INITIAL_DRONES.forEach((d) => {
          if (d.status !== "in_flight") return;
        });
        // update histories based on new drone state
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Sync histories whenever drones update
  useEffect(() => {
    setHistories((prev) => {
      const next = { ...prev };
      drones.forEach((d) => {
        if (d.status !== "in_flight") return;
        const h = next[d.id] || { droneId: d.id, batteryHistory: [], altitudeHistory: [] };
        const bh = [...h.batteryHistory, d.battery].slice(-MAX_HISTORY);
        const ah = [...h.altitudeHistory, d.altitude].slice(-MAX_HISTORY);
        next[d.id] = { ...h, batteryHistory: bh, altitudeHistory: ah };
      });
      return next;
    });
  }, [drones]);

  return { drones, histories };
}
