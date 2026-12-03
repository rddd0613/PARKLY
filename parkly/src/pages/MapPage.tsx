import { useEffect, useState } from "react";
import { CarFront, LocateFixed, MapPin, TriangleAlert } from "lucide-react";
import MapView from "../components/MapView";
import Logo from "../components/Logo";
import { Badge, Button, Card, Eyebrow, IconButton, Notice, Spinner } from "../components/ui";
import { canRetry, problemOf, useGps } from "../hooks/useGps";
import { usePreferences } from "../hooks/usePreferences";
import { accuracyLevel, formatCoords } from "../lib/geo";
import { loadSpot } from "../lib/storage";
import type { LatLng } from "../types";

export default function MapPage() {
  const { status, fix, locate, startDemo } = useGps();
  const { s } = usePreferences();
  const [focus, setFocus] = useState<LatLng | null>(null);
  const spot = loadSpot();

  useEffect(() => {
    if (status === "idle") locate();
  }, [status, locate]);

  useEffect(() => {
    if (fix) setFocus({ lat: fix.lat, lng: fix.lng });
  }, [fix]);

  const isDemo = fix?.source === "demo";
  const level = fix?.source === "gps" ? accuracyLevel(fix.accuracy) : null;
  const problem = problemOf(status);

  function recenter() {
    if (isDemo && fix) setFocus({ lat: fix.lat, lng: fix.lng });
    else locate();
  }

  return (
    <div className="relative h-[calc(100dvh-5rem)] md:h-dvh">
      <MapView user={fix} car={spot} focus={focus} underHeader />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] flex items-center justify-between p-4">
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
          {status === "ready" && isDemo && (
            <Badge tone="warn" className="shadow-card">
              {s.common.demoMode}
            </Badge>
          )}
          {status === "ready" && !isDemo && fix && (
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

      <IconButton
        aria-label={isDemo ? s.map.recenterDemo : s.map.recenter}
        onClick={recenter}
        disabled={status === "locating"}
        className="absolute end-4 bottom-64 z-[500] size-11"
      >
        {status === "locating" ? <Spinner /> : <LocateFixed className="size-5" />}
      </IconButton>

      <div className="absolute inset-x-0 bottom-0 z-[500] p-4">
        <Card className="mx-auto max-w-md">
          {(status === "idle" || status === "locating") && (
            <div className="flex items-center gap-3 py-2">
              <Spinner className="size-5 text-forest-700" />
              <div>
                <p className="text-sm font-semibold">{s.map.finding}</p>
                <p className="text-xs text-charcoal-500">{s.map.allow}</p>
              </div>
            </div>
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
                <Button full variant="secondary" onClick={startDemo}>
                  {s.common.useDemo}
                </Button>
              </div>
            </>
          )}

          {status === "ready" && fix && (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Eyebrow>{isDemo ? s.common.demoLocation : s.map.yourLocation}</Eyebrow>
                  <p className="mt-1 font-mono text-sm text-charcoal-700"><bdi dir="ltr">{formatCoords(fix)}</bdi></p>
                </div>
                {level && <Badge tone={level === "poor" ? "warn" : "green"}>{s.accuracy[level]}</Badge>}
              </div>

              {isDemo && (
                <Notice tone="warn" className="mt-3">
                  {s.map.demoNotice}
                </Notice>
              )}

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
                {isDemo && (
                  <Button full variant="ghost" onClick={locate}>
                    {s.map.useReal}
                  </Button>
                )}
                {!isDemo && spot && (
                  <Button to="/car" full variant="ghost" icon={<CarFront className="size-4" />}>
                    {s.map.findCar}
                  </Button>
                )}
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
