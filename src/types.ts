export type LatLng = {
  lat: number;
  lng: number;
};

export type Fix = LatLng & {
  accuracy: number | null;
  timestamp: number;
  source: "gps" | "demo";
};

export type SpotSource = "gps" | "manual" | "demo";

export type ParkingSpot = LatLng & {
  id: string;
  savedAt: string;
  adjustedAt?: string;
  accuracy: number | null;
  source: SpotSource;
  floor?: string;
  zone?: string;
  notes?: string;
  photoId?: string;
  updatedAt?: string;
};

export type DistanceUnit = "meters" | "feet";

export type Theme = "light" | "dark" | "auto";

export type Language = "en" | "ar";

export type Settings = {
  highAccuracy: boolean;
  unit: DistanceUnit;
  theme: Theme;
  language: Language;
};
