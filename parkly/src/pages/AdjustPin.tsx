import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { Check, Hand } from "lucide-react";
import MapView from "../components/MapView";
import { Button, Card, Notice, PageHeader } from "../components/ui";
import { useGps } from "../hooks/useGps";
import { usePreferences } from "../hooks/usePreferences";
import { distanceMeters, formatCoords, formatDistance } from "../lib/geo";
import { loadSpot, saveSpot } from "../lib/storage";
import type { LatLng } from "../types";

export default function AdjustPin() {
  const navigate = useNavigate();
  const { fix } = useGps();
  const { s, settings } = usePreferences();
  const [spot] = useState(loadSpot);
  const [error, setError] = useState(false);
  const [position, setPosition] = useState<LatLng | null>(spot ? { lat: spot.lat, lng: spot.lng } : null);

  if (!spot || !position) return <Navigate to="/car" replace />;

  const moved = distanceMeters(spot, position);
  const sameMode = fix && (fix.source === "demo") === (spot.source === "demo");

  function confirm() {
    if (!spot || !position) return;
    const saved = saveSpot({
      ...spot,
      lat: position.lat,
      lng: position.lng,
      source: spot.source === "demo" ? "demo" : "manual",
      accuracy: null,
      adjustedAt: new Date().toISOString(),
    });
    if (saved) navigate("/car", { replace: true, state: { toast: s.adjust.toast } });
    else setError(true);
  }

  return (
    <div className="flex h-[calc(100dvh-5rem)] flex-col md:h-dvh">
      <PageHeader title={s.adjust.title} back />

      <div className="relative flex-1">
        <MapView user={sameMode ? fix : null} car={position} focus={spot} draggableCar onCarMove={setPosition} initialZoom={18} />

        <div className="absolute inset-x-0 bottom-0 z-[500] p-4">
          <Card className="mx-auto max-w-md">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Hand className="size-4 text-forest-700" />
              {s.adjust.hint}
            </p>
            <div className="mt-2 flex items-center justify-between font-mono text-xs text-charcoal-500">
              <span><bdi dir="ltr">{formatCoords(position)}</bdi></span>
              <span>{moved < 1 ? s.adjust.notMoved : s.adjust.moved(formatDistance(moved, settings.unit, s.units))}</span>
            </div>
            {error && (
              <Notice tone="error" className="mt-3">
                {s.adjust.error}
              </Notice>
            )}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={() => navigate(-1)}>
                {s.common.cancel}
              </Button>
              <Button onClick={confirm} disabled={moved < 1} icon={<Check className="size-4" />}>
                {s.adjust.confirm}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
