import { createContext, useCallback, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { Fix } from "../types";
import { DEMO_LOCATION } from "../lib/geo";
import { loadSettings } from "../lib/storage";

export type LocationStatus = "idle" | "locating" | "ready" | "denied" | "unavailable" | "timeout" | "unsupported" | "insecure";

export type LocationProblem = "denied" | "unavailable" | "timeout" | "unsupported" | "insecure";

export function problemOf(status: LocationStatus): LocationProblem | null {
  return status === "idle" || status === "locating" || status === "ready" ? null : status;
}

export function canRetry(problem: LocationProblem) {
  return problem !== "unsupported" && problem !== "insecure";
}

type GpsValue = {
  status: LocationStatus;
  fix: Fix | null;
  locate: () => void;
  startDemo: () => void;
};

const GpsContext = createContext<GpsValue | null>(null);

export function GpsProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<LocationStatus>("idle");
  const [fix, setFix] = useState<Fix | null>(null);

  const locate = useCallback(() => {
    if (!window.isSecureContext) {
      setFix(null);
      setStatus("insecure");
      return;
    }

    if (!("geolocation" in navigator)) {
      setFix(null);
      setStatus("unsupported");
      return;
    }

    setStatus("locating");

    navigator.geolocation.getCurrentPosition(
      (result) => {
        setFix({
          lat: result.coords.latitude,
          lng: result.coords.longitude,
          accuracy: Math.round(result.coords.accuracy),
          timestamp: result.timestamp,
          source: "gps",
        });
        setStatus("ready");
      },
      (error) => {
        setFix(null);
        if (error.code === error.PERMISSION_DENIED) setStatus("denied");
        else if (error.code === error.TIMEOUT) setStatus("timeout");
        else setStatus("unavailable");
      },
      { enableHighAccuracy: loadSettings().highAccuracy, timeout: 20000, maximumAge: 0 },
    );
  }, []);

  const startDemo = useCallback(() => {
    setFix({ ...DEMO_LOCATION, accuracy: null, timestamp: Date.now(), source: "demo" });
    setStatus("ready");
  }, []);

  return <GpsContext.Provider value={{ status, fix, locate, startDemo }}>{children}</GpsContext.Provider>;
}

export function useGps() {
  const value = useContext(GpsContext);
  if (!value) throw new Error("useGps must be used inside GpsProvider");
  return value;
}
