import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { CarFront, Check, Hand, LocateFixed, MapPin, TriangleAlert } from "lucide-react";
import MapView, { RIYADH } from "../components/MapView";
import Logo from "../components/Logo";
import PlaceSearch from "../components/PlaceSearch";
import { Badge, Button, Card, Eyebrow, IconButton, Notice, Spinner } from "../components/ui";
import { canRetry, problemOf, useGps } from "../hooks/useGps";
import { usePreferences } from "../hooks/usePreferences";
import { accuracyLevel, formatCoords } from "../lib/geo";
import { loadSpot } from "../lib/storage";
import type { LatLng } from "../types";

export default function MapPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { status, fix, locate } = useGps();
  const { s } = usePreferences();
  const spot = loadSpot();
  const [focus, setFocus] = useState<LatLng | null>(null);
  const [picked, setPicked] = useState<LatLng | null>(() => {
    const pick = (location.state as { pick?: LatLng | true } | null)?.pick;
    if (!pick) return null;
    const start = pick === true ? fix ?? spot ?? RIYADH : pick;
    return { lat: start.lat, lng: start.lng };
  });

  useEffect(() => {
    if (status === "idle") locate();
  }, [status, locate]);

  useEffect(() => {
    if (fix && !picked) setFocus({ lat: fix.lat, lng: fix.lng });
  }, [fix]);

  const level = fix ? accuracyLevel(fix.accuracy) : null;
  const problem = problemOf(status);

  function startPicking() {
    const start = fix ?? spot ?? RIYADH;
    setPicked({ lat: start.lat, lng: start.lng });
    setFocus({ lat: start.lat, lng: start.lng });
  }

  function confirmPicked() {
    if (picked) navigate("/save", { state: { picked } });
  }

  const pickButton = (
    <Button full variant="secondary" onClick={startPicking} icon={<Hand className="size-4" />}>
      {s.map.pick}
    </Button>
  );

  return (
    <div className="relative h-[calc(100dvh-5rem)]">
      <MapView
        user={fix}
        car={picked ?? spot}
        focus={focus}
        draggableCar={!!picked}
        onCarMove={setPicked}
        underHeader
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[600] space-y-3 p-4">
        <div className="flex items-center justify-between">
          <span className="pointer-events-auto rounded-full bg-ivory-50 py-0.5 pr-1.5 pl-2 shadow-card">
            <Logo />
          </span>
          <span className="pointer-events-auto">
            {status === "locating" && (
              <Badge tone="neutral" className="shadow-card">
                <Spinner className="size-3" />
                {s.common.locating}
              </Badge>
            )}
            {status === "ready" && fix && (
              <Badge tone={level === "poor" ? "warn" : "green"} className="shadow-card">
                <LocateFixed className="size-3.5" />
                {s.common.gpsBadge(fix.accuracy ?? 0)}
              </Badge>
            )}
            {problem && (
              <Badge tone="neutral" className="shadow-card">
                {s.common.locationOff}
              </Badge>
            )}
          </span>
        </div>
        <div className="pointer-events-auto">
          <PlaceSearch
            near={fix}
            onPick={(place) => {
              setPicked({ lat: place.lat, lng: place.lng });
              setFocus({ lat: place.lat, lng: place.lng });
            }}
          />
        </div>
      </div>

      <IconButton
        aria-label={s.map.recenter}
        onClick={locate}
        disabled={status === "locating"}
        className="absolute end-4 bottom-72 z-[500] size-11"
      >
        {status === "locating" ? <Spinner /> : <LocateFixed className="size-5" />}
      </IconButton>

      <div className="absolute inset-x-0 bottom-0 z-[500] p-4">
        <Card>
          {picked ? (
            <>
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Hand className="size-4 text-forest-700" />
                {s.map.pickHint}
              </p>
              <p className="mt-2 font-mono text-xs text-charcoal-500"><bdi dir="ltr">{formatCoords(picked)}</bdi></p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={() => setPicked(null)}>
                  {s.common.cancel}
                </Button>
                <Button onClick={confirmPicked} icon={<Check className="size-4" />}>
                  {s.map.usePicked}
                </Button>
              </div>
            </>
          ) : (
            <>
              {(status === "idle" || status === "locating") && (
                <>
                  <div className="flex items-center gap-3 py-2">
                    <Spinner className="size-5 text-forest-700" />
                    <div>
                      <p className="text-sm font-semibold">{s.map.finding}</p>
                      <p className="text-xs text-charcoal-500">{s.map.allow}</p>
                    </div>
                  </div>
                  <div className="mt-3">{pickButton}</div>
                </>
              )}

              {problem && (
                <>
                  <Notice tone="error" title={s.problems[problem].title}>
                    {s.problems[problem].text}
                  </Notice>
                  <div className="mt-3 grid gap-2">
                    {canRetry(problem) && (
                      <Button full onClick={locate} icon={<LocateFixed className="size-4" />}>
                        {s.common.tryAgain}
                      </Button>
                    )}
                    {pickButton}
                  </div>
                </>
              )}

              {status === "ready" && fix && (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Eyebrow>{s.map.yourLocation}</Eyebrow>
                      <p className="mt-1 font-mono text-sm text-charcoal-700"><bdi dir="ltr">{formatCoords(fix)}</bdi></p>
                    </div>
                    {level && <Badge tone={level === "poor" ? "warn" : "green"}>{s.accuracy[level]}</Badge>}
                  </div>

                  {level === "poor" && (
                    <Notice tone="warn" className="mt-3">
                      <span className="flex gap-2">
                        <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                        {s.map.weak(fix.accuracy ?? 0)}
                      </span>
                    </Notice>
                  )}

                  <div className="mt-4 grid gap-2">
                    <Button to="/save" full icon={<MapPin className="size-4" />}>
                      {s.map.save}
                    </Button>
                    {pickButton}
                    {spot && (
                      <Button to="/car" full variant="ghost" icon={<CarFront className="size-4" />}>
                        {s.map.findCar}
                      </Button>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
