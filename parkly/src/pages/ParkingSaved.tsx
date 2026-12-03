import { Navigate } from "react-router";
import { Check, Clock, Move } from "lucide-react";
import MapView from "../components/MapView";
import { Badge, Button, Card, Notice, SpotSourceBadge, WalkIcon } from "../components/ui";
import { accuracyLevel, formatCoords, formatTime } from "../lib/geo";
import { loadSpot } from "../lib/storage";
import { usePhoto } from "../hooks/usePhoto";
import { useState } from "react";
import { usePreferences } from "../hooks/usePreferences";

export default function ParkingSaved() {
  const { s, locale } = usePreferences();
  const [spot] = useState(loadSpot);
  const photo = usePhoto(spot?.photoId);
  if (!spot) return <Navigate to="/car" replace />;

  const weakSignal = spot.source === "gps" && accuracyLevel(spot.accuracy) === "poor";
  const place = [spot.floor, spot.zone].filter(Boolean).join(" · ");

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-5rem)] max-w-xl flex-col items-center px-5 pt-10 pb-8 md:min-h-dvh">
      <span className="grid size-20 place-items-center rounded-full bg-mint-100">
        <span className="grid size-14 place-items-center rounded-full bg-forest-700 text-ivory-50">
          <Check className="size-7" strokeWidth={2.5} />
        </span>
      </span>
      <h1 className="mt-5 text-2xl font-semibold">{s.saved.title}</h1>
      <p className="mt-2 max-w-xs text-center text-sm text-charcoal-500">
        {s.saved.text}
      </p>

      <Card className="mt-7 w-full overflow-hidden p-0">
        <div className="h-40">
          <MapView car={spot} interactive={false} initialZoom={17} />
        </div>
        <div className="p-4">
          <div className="flex items-start gap-3">
            {photo.url && <img src={photo.url} alt={s.form.photoAlt} className="size-14 shrink-0 rounded-xl object-cover" />}
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{place || s.common.parkingSpot}</p>
                <SpotSourceBadge spot={spot} />
              </div>
              <p className="mt-1 font-mono text-xs text-charcoal-500"><bdi dir="ltr">{formatCoords(spot)}</bdi></p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 border-t border-ivory-200 pt-3 font-mono text-xs text-charcoal-500">
            <Clock className="size-3.5" />
            {formatTime(spot.savedAt, locale)}
          </div>
        </div>
      </Card>

      {weakSignal && (
        <Notice tone="warn" className="mt-4 w-full">
          {s.saved.weak}
        </Notice>
      )}

      <div className="mt-auto grid w-full gap-2 pt-8">
        <Button to="/car" full icon={<WalkIcon />}>
          {s.saved.findCar}
        </Button>
        <Button to="/adjust" full variant="secondary" icon={<Move className="size-4" />}>
          {s.saved.adjust}
        </Button>
        <Button to="/map" full variant="ghost">
          {s.saved.backToMap}
        </Button>
      </div>
      {spot.source === "demo" && (
        <Badge tone="warn" className="mt-3">
          {s.saved.demoSaved}
        </Badge>
      )}
    </div>
  );
}
