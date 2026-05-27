export type DroneStatus = "in_flight" | "pre_flight" | "idle" | "rth";
export type GpsFix = "3D" | "2D" | "none";

export type Drone = {
  id: string;
  model: string;
  pilot: string;
  status: DroneStatus;
  battery: number;
  signal: number;
  altitude: number;
  groundSpeed: number;
  flightTimeSec: number;
  gpsFix: GpsFix;
  position: [number, number];
  home: [number, number];
  waypoints: [number, number][];
  cameraUrl: string;
  heading: number;
};

export type NearbyTraffic = {
  id: string;
  operator: string;
  type: string;
  altitude: number;
  position: [number, number];
  distance: number;
};

// Perth/Pilbara area coordinates
const KARRATHA_BASE: [number, number] = [-20.7377, 116.8463];

export const INITIAL_DRONES: Drone[] = [
  {
    id: "VTX-01",
    model: "DJI Mavic 3 Enterprise",
    pilot: "J. Morrison",
    status: "in_flight",
    battery: 78,
    signal: 5,
    altitude: 95,
    groundSpeed: 12.4,
    flightTimeSec: 1247,
    gpsFix: "3D",
    position: [-20.728, 116.852],
    home: KARRATHA_BASE,
    waypoints: [
      [-20.735, 116.860],
      [-20.742, 116.870],
      [-20.750, 116.865],
      [-20.745, 116.850],
    ],
    cameraUrl:
      "https://www.pexels.com/download/video/5537978/?fps=24.0&h=1080&w=1920",
    heading: 47,
  },
  {
    id: "VTX-02",
    model: "DJI Matrice 300 RTK",
    pilot: "S. Clarke",
    status: "in_flight",
    battery: 52,
    signal: 4,
    altitude: 120,
    groundSpeed: 8.1,
    flightTimeSec: 2891,
    gpsFix: "3D",
    position: [-20.748, 116.844],
    home: [-20.745, 116.840],
    waypoints: [
      [-20.753, 116.835],
      [-20.760, 116.828],
      [-20.755, 116.820],
      [-20.748, 116.825],
    ],
    cameraUrl:
      "https://cdn.coverr.co/videos/coverr-aerial-drone-view-of-the-sunset-over-the-mountains-1580/1080p.mp4",
    heading: 225,
  },
  {
    id: "VTX-03",
    model: "Autel EVO II Pro",
    pilot: "T. Nguyen",
    status: "pre_flight",
    battery: 100,
    signal: 5,
    altitude: 0,
    groundSpeed: 0,
    flightTimeSec: 0,
    gpsFix: "3D",
    position: [-20.7377, 116.8463],
    home: [-20.7377, 116.8463],
    waypoints: [
      [-20.730, 116.856],
      [-20.725, 116.863],
      [-20.720, 116.858],
    ],
    cameraUrl: "",
    heading: 0,
  },
  {
    id: "VTX-04",
    model: "Skydio 2+",
    pilot: "R. Patel",
    status: "idle",
    battery: 91,
    signal: 5,
    altitude: 0,
    groundSpeed: 0,
    flightTimeSec: 0,
    gpsFix: "2D",
    position: [-20.7380, 116.8470],
    home: [-20.7380, 116.8470],
    waypoints: [],
    cameraUrl: "",
    heading: 0,
  },
];

export const NEARBY_TRAFFIC: NearbyTraffic[] = [
  { id: "OTHER-A7", operator: "Rio Tinto Aviation", type: "Fixed-wing", altitude: 300, position: [-20.715, 116.875], distance: 2.1 },
  { id: "MWRO-12", operator: "CASA Survey", type: "Multirotor", altitude: 80, position: [-20.762, 116.832], distance: 3.4 },
  { id: "CORP-05", operator: "BHP Insp. Svcs", type: "Multirotor", altitude: 60, position: [-20.729, 116.822], distance: 2.8 },
];

export const PREFLIGHT_CHECKLIST = [
  { id: "battery", label: "Battery ≥ 80% and locked in" },
  { id: "gps", label: "GPS lock confirmed (≥ 8 sats)" },
  { id: "props", label: "Propellers inspected & secured" },
  { id: "geofence", label: "Geofence boundaries uploaded" },
  { id: "weather", label: "Weather window cleared (wind < 15 knots)" },
  { id: "comms", label: "Radio comms tested on ch. 8" },
  { id: "camera", label: "Camera gimbal calibrated" },
  { id: "airspace", label: "CASA airspace notification submitted" },
  { id: "waypoints", label: "Flight plan waypoints verified" },
  { id: "failsafe", label: "RTH failsafe set to home point" },
];
