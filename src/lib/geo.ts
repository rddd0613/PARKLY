import type { DistanceUnit, LatLng } from "../types";

export const DEMO_LOCATION: LatLng = { lat: 24.6911, lng: 46.6853 };

export type AccuracyLevel = "good" | "fair" | "poor";

export function accuracyLevel(accuracy: number | null): AccuracyLevel | null {
  if (accuracy === null) return null;
  if (accuracy <= 25) return "good";
  if (accuracy <= 75) return "fair";
  return "poor";
}

export function distanceMeters(a: LatLng, b: LatLng) {
  const earthRadius = 6371000;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * earthRadius * Math.asin(Math.sqrt(h));
}

type UnitLabels = { m: string; km: string; ft: string; mi: string };

const englishUnits: UnitLabels = { m: "m", km: "km", ft: "ft", mi: "mi" };

export function formatDistance(meters: number, unit: DistanceUnit, labels: UnitLabels = englishUnits) {
  if (unit === "feet") {
    const feet = meters * 3.28084;
    return feet < 1000 ? `${Math.round(feet)} ${labels.ft}` : `${(meters / 1609.344).toFixed(1)} ${labels.mi}`;
  }
  return meters < 1000 ? `${Math.round(meters)} ${labels.m}` : `${(meters / 1000).toFixed(1)} ${labels.km}`;
}

export function walkingMinutes(meters: number) {
  return Math.max(1, Math.round(meters / 80));
}

export function formatCoords(point: LatLng) {
  return `${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}`;
}

export function formatTime(iso: string, locale?: string) {
  return new Date(iso).toLocaleString(locale, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export function walkingDirectionsUrl(point: LatLng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${point.lat},${point.lng}&travelmode=walking`;
}
