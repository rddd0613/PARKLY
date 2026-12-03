import { useEffect, useState } from "react";
import { Clock, ImageOff, MapPin, Move, NotebookText, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { useNavigate } from "react-router";
import MapView from "../components/MapView";
import Logo from "../components/Logo";
import { Badge, Button, Card, ConfirmDialog, Eyebrow, Notice, Spinner, SpotSourceBadge, WalkIcon, buttonClass } from "../components/ui";
import { problemOf, useGps } from "../hooks/useGps";
import { usePreferences } from "../hooks/usePreferences";
import { distanceMeters, formatCoords, formatDistance, formatTime, walkingDirectionsUrl, walkingMinutes } from "../lib/geo";
import { usePhoto } from "../hooks/usePhoto";
import { deletePhoto } from "../lib/photos";
import { clearSpot, loadSpotState } from "../lib/storage";
import emptyParkingSpot from "../assets/empty-parking-spot.png";

function Header({ hasPin }: { hasPin: boolean }) {
  const { s } = usePreferences();
  return (
    <header className="flex items-center justify-between px-5 pt-6 pb-4">
      <span className="flex items-center gap-2.5">
        <Logo />
        <span className="h-5.5 w-px bg-ivory-200" />
        <span className="text-[17px] font-bold tracking-tight">{s.car.title}</span>
      </span>
      <Badge tone={hasPin ? "green" : "neutral"}>{hasPin ? s.car.pinActive : s.car.noPin}</Badge>
    </header>
  );
}

export default function MyCar() {
  const navigate = useNavigate();
  const [initial] = useState(loadSpotState);
  const [spot, setSpot] = useState(initial.spot);
  const [askDelete, setAskDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { status, fix, locate } = useGps();
  const photo = usePhoto(spot?.photoId);
  const { s, settings, locale } = usePreferences();
  const unit = settings.unit;

  useEffect(() => {
    if (initial.damaged) clearSpot();
  }, [initial.damaged]);

  useEffect(() => {
    if (spot && status === "idle") locate();
  }, [spot, status, locate]);

  if (!spot) {
    return (
      <div className="mx-auto flex min-h-[calc(100dvh-5rem)] max-w-xl flex-col md:min-h-dvh">
        <Header hasPin={false} />
        {initial.damaged && (
          <Notice tone="error" title={s.car.damagedTitle} className="mx-5">
            {s.car.damagedText}
          </Notice>
        )}
        <div className="flex flex-1 flex-col items-center justify-center px-5 pb-10 text-center">
          <img src={emptyParkingSpot} alt={s.car.emptyAlt} className="size-64 rounded-[28px] object-cover" />
          <h2 className="mt-8 text-xl font-semibold">{s.car.emptyTitle}</h2>
          <p className="mt-2 max-w-xs text-sm text-charcoal-500">
            {s.car.emptyText}
          </p>
          <Button to="/map" full className="mt-8 max-w-sm" icon={<MapPin className="size-4" />}>
            {s.car.save}
          </Button>
        </div>
      </div>
    );
  }

  const sameMode = !!fix && (fix.source === "demo") === (spot.source === "demo");
  const user = sameMode ? fix : null;
  const distance = user ? distanceMeters(user, spot) : null;
  const problem = problemOf(status);
  const place = [spot.floor, spot.zone].filter(Boolean).join(" · ");

  async function deleteSpot() {
    if (!spot) return;
    setDeleting(true);
    clearSpot();
    await deletePhoto(spot.photoId);
    setDeleting(false);
    setAskDelete(false);
    setSpot(null);
    navigate("/car", { replace: true, state: { toast: s.car.deletedToast } });
  }

  return (
    <div className="mx-auto max-w-xl pb-8">
      <Header hasPin />

      <div className="relative mx-5 h-[42dvh] min-h-64 overflow-hidden rounded-2xl border border-ivory-200">
        <MapView user={user} car={spot} focus={user ? null : spot} fitTo={user ? [user, spot] : undefined} showRoute />
        <button
          type="button"
          onClick={locate}
          disabled={status === "locating"}
          className="absolute bottom-3 start-3 z-[500] inline-flex items-center gap-1.5 rounded-full bg-ivory-50 px-3 py-2 text-xs font-semibold text-forest-700 shadow-card"
        >
          {status === "locating" ? <Spinner className="size-3.5" /> : <RefreshCw className="size-3.5" />}
          {s.car.update}
        </button>
      </div>

      <div className="mt-4 space-y-4 px-5">
        <Card>
          {distance !== null ? (
            <>
              <p className="text-sm text-charcoal-500">
                <span className="font-display text-3xl font-semibold text-charcoal-900">{formatDistance(distance, unit, s.units)}</span>
                {distance < 15 ? s.car.nextTo : s.car.walk(walkingMinutes(distance))}
              </p>
              <p className="mt-0.5 text-[11px] text-charcoal-500">{s.car.straight}</p>
              {user?.accuracy != null && user.accuracy > distance && (
                <Notice tone="warn" className="mt-3">
                  {s.car.accuracyWarn(user.accuracy)}
                </Notice>
              )}
            </>
          ) : (
            <p className="text-sm text-charcoal-500">
              {status === "locating" ? s.car.measuring : fix && !sameMode ? s.car.demoMismatch : s.car.updateToSee}
            </p>
          )}

          {problem && (
            <Notice tone="error" title={s.problems[problem].title} className="mt-3">
              {s.problems[problem].text}
            </Notice>
          )}

          <div className="mt-4 grid gap-2">
            <a
              href={walkingDirectionsUrl(spot)}
              target="_blank"
              rel="noreferrer"
              className={buttonClass("primary", true)}
            >
              <WalkIcon />
              {s.car.directions}
            </a>
            <Button to="/adjust" full variant="secondary" icon={<Move className="size-4" />}>
              {s.car.adjust}
            </Button>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-2">
            <div>
              <Eyebrow>{s.car.savedLocation}</Eyebrow>
              <p className="mt-1 text-lg font-semibold">{place || s.common.parkingSpot}</p>
            </div>
            <SpotSourceBadge spot={spot} />
          </div>
          <p className="mt-1 font-mono text-xs text-charcoal-500"><bdi dir="ltr">{formatCoords(spot)}</bdi></p>

          {photo.url && (
            <img src={photo.url} alt={s.car.photoAlt} className="mt-4 h-52 w-full rounded-xl object-cover" />
          )}
          {photo.loading && <div className="mt-4 h-52 w-full animate-pulse rounded-xl bg-ivory-200" />}
          {photo.missing && (
            <p className="mt-3 flex items-center gap-1.5 text-xs text-amber-800">
              <ImageOff className="size-3.5" />
              {s.car.photoMissing}
            </p>
          )}

          {(spot.floor || spot.zone) && (
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-ivory-100 px-3 py-2.5">
                <p className="text-[11px] text-charcoal-500">{s.car.floor}</p>
                <p className="font-semibold">{spot.floor ?? "—"}</p>
              </div>
              <div className="rounded-xl bg-ivory-100 px-3 py-2.5">
                <p className="text-[11px] text-charcoal-500">{s.car.zone}</p>
                <p className="font-semibold">{spot.zone ?? "—"}</p>
              </div>
            </div>
          )}

          {spot.notes && (
            <div className="mt-4">
              <p className="flex items-center gap-1.5 text-xs font-bold">
                <NotebookText className="size-3.5" />
                {s.car.notes}
              </p>
              <p className="mt-1 text-sm text-charcoal-700">{spot.notes}</p>
            </div>
          )}

          <div className="mt-4 space-y-1 border-t border-ivory-200 pt-3 font-mono text-xs text-charcoal-500">
            <p className="flex items-center gap-1.5">
              <Clock className="size-3.5" />
              {s.car.savedAt(formatTime(spot.savedAt, locale))}
            </p>
            {spot.adjustedAt && <p className="ps-5">{s.car.adjustedAt(formatTime(spot.adjustedAt, locale))}</p>}
            {spot.updatedAt && <p className="ps-5">{s.car.editedAt(formatTime(spot.updatedAt, locale))}</p>}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button to="/edit" variant="secondary" icon={<Pencil className="size-4" />}>
              {s.car.edit}
            </Button>
            <Button variant="danger" onClick={() => setAskDelete(true)} icon={<Trash2 className="size-4" />}>
              {s.car.delete}
            </Button>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={askDelete}
        title={s.car.deleteTitle}
        message={s.car.deleteText}
        confirmLabel={s.car.delete}
        busy={deleting}
        onConfirm={deleteSpot}
        onCancel={() => setAskDelete(false)}
      />
    </div>
  );
}
