const DEV_STATIC_PORTS = new Set(["5500", "5173", "8000", "8080"]);

export const API_BASE = DEV_STATIC_PORTS.has(location.port) ? "http://localhost:3000/api" : "/api";

export const SEVERITY_META = {
  advisory: { label: "Advisory", icon: "info" },
  watch: { label: "Watch", icon: "eye" },
  warning: { label: "Warning", icon: "triangle" },
  evacuate: { label: "Evacuate", icon: "arrow" }
};

export const HAZARD_META = {
  typhoon: "Typhoon", flood: "Flood", earthquake: "Earthquake",
  landslide: "Landslide", fire: "Fire", other: "Other"
};
