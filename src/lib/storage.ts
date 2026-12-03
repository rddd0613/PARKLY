import type { ParkingSpot, Settings, SpotSource } from "../types";

const SPOT_KEY = "parkly.spot";
const SETTINGS_KEY = "parkly.settings";
const sources: SpotSource[] = ["gps", "manual", "demo"];

export const defaultSettings: Settings = {
  highAccuracy: true,
  unit: "meters",
  theme: "light",
  language: "en",
};

function optionalText(value: unknown) {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function toSpot(value: unknown): ParkingSpot | null {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  const lat = data.lat;
  const lng = data.lng;

  if (typeof lat !== "number" || typeof lng !== "number") return null;
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  if (typeof data.savedAt !== "string" || Number.isNaN(Date.parse(data.savedAt))) return null;

  return {
    id: optionalText(data.id) ?? String(Date.parse(data.savedAt)),
    lat,
    lng,
    savedAt: data.savedAt,
    accuracy: typeof data.accuracy === "number" && Number.isFinite(data.accuracy) ? data.accuracy : null,
    source: sources.includes(data.source as SpotSource) ? (data.source as SpotSource) : "manual",
    floor: optionalText(data.floor),
    zone: optionalText(data.zone),
    notes: optionalText(data.notes),
    photoId: optionalText(data.photoId),
    adjustedAt: optionalText(data.adjustedAt),
    updatedAt: optionalText(data.updatedAt),
  };
}

export function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function loadSpotState(): { spot: ParkingSpot | null; damaged: boolean } {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(SPOT_KEY);
  } catch {
    return { spot: null, damaged: false };
  }
  if (!raw) return { spot: null, damaged: false };

  try {
    const spot = toSpot(JSON.parse(raw));
    return spot ? { spot, damaged: false } : { spot: null, damaged: true };
  } catch {
    return { spot: null, damaged: true };
  }
}

export function loadSpot() {
  return loadSpotState().spot;
}

export function saveSpot(spot: ParkingSpot) {
  try {
    localStorage.setItem(SPOT_KEY, JSON.stringify(spot));
    return true;
  } catch {
    return false;
  }
}

export function clearSpot() {
  try {
    localStorage.removeItem(SPOT_KEY);
  } catch {
    return;
  }
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    const saved = raw ? (JSON.parse(raw) as Partial<Settings>) : {};
    return {
      highAccuracy: typeof saved.highAccuracy === "boolean" ? saved.highAccuracy : defaultSettings.highAccuracy,
      unit: saved.unit === "feet" ? "feet" : "meters",
      theme: saved.theme === "dark" || saved.theme === "auto" ? saved.theme : "light",
      language: saved.language === "ar" ? "ar" : "en",
    };
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: Settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    return;
  }
}
