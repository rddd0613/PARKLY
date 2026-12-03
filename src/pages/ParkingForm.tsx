import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { Camera, CircleCheck, Hand, ImageOff, LocateFixed, MapPin, Move, RefreshCw, Trash2 } from "lucide-react";
import { Badge, Button, Card, Chip, Label, Notice, PageHeader, Spinner, SpotSourceBadge, TextArea, TextField } from "../components/ui";
import { canRetry, problemOf, useGps } from "../hooks/useGps";
import { usePreferences } from "../hooks/usePreferences";
import { usePhoto } from "../hooks/usePhoto";
import { accuracyLevel, formatCoords, formatTime } from "../lib/geo";
import { deletePhoto, preparePhoto, savePhoto } from "../lib/photos";
import { loadSpot, newId, saveSpot } from "../lib/storage";
import type { LatLng, ParkingSpot } from "../types";

const STALE_AFTER = 2 * 60 * 1000;

type PhotoChoice = { kind: "keep" } | { kind: "remove" } | { kind: "new"; blob: Blob; url: string };

function pickedFrom(state: unknown): LatLng | null {
  const picked = (state as { picked?: LatLng } | null)?.picked;
  return picked && Number.isFinite(picked.lat) && Number.isFinite(picked.lng) ? picked : null;
}

function LocationSection({ picked }: { picked: LatLng | null }) {
  const navigate = useNavigate();
  const { status, fix, locate } = useGps();
  const { s } = usePreferences();
  const problem = problemOf(status);
  const level = fix ? accuracyLevel(fix.accuracy) : null;
  const pickOnMap = () => navigate("/map", { state: { pick: picked ?? true } });

  if (picked) {
    return (
      <Card className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-mint-100 text-forest-700">
          <Hand className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-forest-500">{s.form.picked}</p>
          <p className="font-mono text-sm"><bdi dir="ltr">{formatCoords(picked)}</bdi></p>
        </div>
        <Button variant="secondary" onClick={pickOnMap} className="h-10 px-4" icon={<Move className="size-4" />}>
          {s.form.move}
        </Button>
      </Card>
    );
  }

  if (status === "locating") {
    return (
      <Card className="flex items-center gap-3">
        <Spinner className="size-5 text-forest-700" />
        <p className="text-sm font-semibold">{s.form.getting}</p>
      </Card>
    );
  }

  if (status !== "ready" || !fix) {
    return (
      <Card>
        <Notice tone={problem ? "error" : "info"} title={problem ? s.problems[problem].title : s.form.needLocation}>
          {problem ? s.problems[problem].text : s.form.needLocationText}
        </Notice>
        <div className="mt-3 grid gap-2">
          {(!problem || canRetry(problem)) && (
            <Button full onClick={locate} icon={<LocateFixed className="size-4" />}>
              {problem ? s.common.tryAgain : s.common.useMyLocation}
            </Button>
          )}
          <Button full variant="secondary" onClick={pickOnMap} icon={<Hand className="size-4" />}>
            {s.map.pick}
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="flex items-center gap-3">
      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-mint-100 text-forest-700">
        <MapPin className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-forest-500">{s.form.captured}</p>
        <p className="font-mono text-sm"><bdi dir="ltr">{formatCoords(fix)}</bdi></p>
        {level && (
          <div className="mt-1.5">
            <Badge tone={level === "poor" ? "warn" : "green"}>
              {s.accuracy[level]} · {s.common.gpsBadge(fix.accuracy ?? 0)}
            </Badge>
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={locate}
        aria-label={s.form.refresh}
        className="grid size-10 shrink-0 place-items-center rounded-full text-forest-700 hover:bg-mint-50"
      >
        <RefreshCw className="size-4" />
      </button>
    </Card>
  );
}

export default function ParkingForm({ editing = false }: { editing?: boolean }) {
  const navigate = useNavigate();
  const location = useLocation();
  const picked = editing ? null : pickedFrom(location.state);
  const { status, fix } = useGps();
  const { s, locale } = usePreferences();
  const [existing] = useState(loadSpot);
  const [floor, setFloor] = useState(editing ? existing?.floor ?? "" : "");
  const [zone, setZone] = useState(editing ? existing?.zone ?? "" : "");
  const [notes, setNotes] = useState(editing ? existing?.notes ?? "" : "");
  const [photo, setPhoto] = useState<PhotoChoice>({ kind: editing ? "keep" : "remove" });
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [acceptWeakSignal, setAcceptWeakSignal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const storedPhoto = usePhoto(editing && photo.kind === "keep" ? existing?.photoId : undefined);

  useEffect(() => {
    return () => {
      if (photo.kind === "new") URL.revokeObjectURL(photo.url);
    };
  }, [photo]);

  if (editing && !existing) return <Navigate to="/car" replace />;

  const usesGps = !editing && !picked;
  const level = usesGps && fix ? accuracyLevel(fix.accuracy) : null;
  const isStale = usesGps && !!fix && Date.now() - fix.timestamp > STALE_AFTER;
  const hasLocation = editing || !!picked || (status === "ready" && !!fix);
  const canSave = hasLocation && !saving && !photoBusy && (level !== "poor" || acceptWeakSignal);
  const previewUrl = photo.kind === "new" ? photo.url : photo.kind === "keep" ? storedPhoto.url : null;

  async function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setPhotoError(null);
    setPhotoBusy(true);
    try {
      const blob = await preparePhoto(file);
      setPhoto({ kind: "new", blob, url: URL.createObjectURL(blob) });
    } catch (problem) {
      const code = problem instanceof Error ? problem.message : "failed";
      setPhotoError(s.photoErrors[code] ?? s.photoErrors.failed);
    } finally {
      setPhotoBusy(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setError(null);

    let photoId = editing ? existing?.photoId : undefined;
    let newPhotoId: string | undefined;

    if (photo.kind === "new") {
      newPhotoId = newId();
      try {
        await savePhoto(newPhotoId, photo.blob);
        photoId = newPhotoId;
      } catch {
        setSaving(false);
        setError(s.form.photoStoreError);
        return;
      }
    } else if (photo.kind === "remove") {
      photoId = undefined;
    }

    const details = {
      floor: floor.trim() || undefined,
      zone: zone.trim() || undefined,
      notes: notes.trim() || undefined,
      photoId,
    };

    let spot: ParkingSpot;
    if (editing && existing) {
      spot = { ...existing, ...details, updatedAt: new Date().toISOString() };
    } else if (picked) {
      spot = {
        id: newId(),
        lat: picked.lat,
        lng: picked.lng,
        accuracy: null,
        source: "manual",
        savedAt: new Date().toISOString(),
        ...details,
      };
    } else if (fix) {
      spot = {
        id: newId(),
        lat: fix.lat,
        lng: fix.lng,
        accuracy: fix.accuracy,
        source: fix.source,
        savedAt: new Date().toISOString(),
        ...details,
      };
    } else {
      setSaving(false);
      return;
    }

    if (!saveSpot(spot)) {
      await deletePhoto(newPhotoId);
      setSaving(false);
      setError(s.form.storageError);
      return;
    }

    if (existing?.photoId && existing.photoId !== spot.photoId) await deletePhoto(existing.photoId);

    if (editing) navigate("/car", { replace: true, state: { toast: s.form.updatedToast } });
    else navigate("/saved", { replace: true });
  }

  return (
    <form onSubmit={handleSubmit}>
      <PageHeader title={editing ? s.form.editTitle : s.form.saveTitle} back />

      <div className="space-y-6 px-5 pb-8">
        {editing && existing ? (
          <Card className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-mint-100 text-forest-700">
              <MapPin className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-sm"><bdi dir="ltr">{formatCoords(existing)}</bdi></p>
              <p className="text-xs text-charcoal-500">{s.form.savedOn(formatTime(existing.savedAt, locale))}</p>
              <div className="mt-1.5">
                <SpotSourceBadge spot={existing} />
              </div>
            </div>
            <Button to="/adjust" variant="secondary" className="h-10 px-4" icon={<Move className="size-4" />}>
              {s.form.move}
            </Button>
          </Card>
        ) : (
          <LocationSection picked={picked} />
        )}

        {!editing && existing && hasLocation && (
          <Notice tone="info">{s.form.replaces(formatTime(existing.savedAt, locale))}</Notice>
        )}

        {isStale && <Notice tone="warn">{s.form.stale}</Notice>}

        {level === "poor" && fix && (
          <Notice tone="warn" title={s.form.weakTitle}>
            {s.form.weakText(fix.accuracy ?? 0)}
            <label className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={acceptWeakSignal}
                onChange={(event) => setAcceptWeakSignal(event.target.checked)}
                className="size-4 accent-forest-700"
              />
              {s.form.saveAnyway}
            </label>
          </Notice>
        )}

        <div>
          <Label>{s.form.photo}</Label>
          <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />

          {previewUrl ? (
            <div className="overflow-hidden rounded-2xl border border-ivory-200 bg-ivory-50">
              <img src={previewUrl} alt={s.form.photoAlt} className="h-48 w-full object-cover" />
              <div className="grid grid-cols-2 gap-2 p-2">
                <Button variant="secondary" className="h-10" onClick={() => fileInput.current?.click()} icon={<Camera className="size-4" />}>
                  {s.form.replace}
                </Button>
                <Button variant="danger" className="h-10" onClick={() => setPhoto({ kind: "remove" })} icon={<Trash2 className="size-4" />}>
                  {s.form.remove}
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={photoBusy || storedPhoto.loading}
              className="flex w-full items-center gap-3 rounded-2xl border-2 border-dashed border-ivory-200 bg-ivory-50 p-4 text-left transition hover:border-forest-300"
            >
              <span className="grid size-10 place-items-center rounded-full bg-mint-100 text-forest-700">
                {photoBusy || storedPhoto.loading ? <Spinner /> : <Camera className="size-5" />}
              </span>
              <span>
                <span className="block text-sm font-semibold">{photoBusy ? s.form.preparing : s.form.addPhoto}</span>
                <span className="block text-xs text-charcoal-500">{s.form.addPhotoHint}</span>
              </span>
            </button>
          )}

          {photo.kind === "keep" && storedPhoto.missing && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-800">
              <ImageOff className="size-3.5" />
              {s.form.photoMissing}
            </p>
          )}
          {photoError && <p className="mt-2 text-xs font-semibold text-danger-700">{photoError}</p>}
        </div>

        <div>
          <Label>{s.form.floor}</Label>
          <TextField aria-label={s.form.floor} placeholder={s.form.floorPlaceholder} maxLength={40} value={floor} onChange={(event) => setFloor(event.target.value)} />
          <div className="mt-2.5 flex flex-wrap gap-2">
            {s.form.floors.map((item) => (
              <Chip key={item} active={floor === item} onClick={() => setFloor(floor === item ? "" : item)}>
                {item}
              </Chip>
            ))}
          </div>
        </div>

        <div>
          <Label>{s.form.zone}</Label>
          <TextField
            aria-label={s.form.zone}
            placeholder={s.form.zonePlaceholder}
            maxLength={40}
            value={zone}
            onChange={(event) => setZone(event.target.value)}
          />
        </div>

        <div>
          <Label>{s.form.notes}</Label>
          <TextArea
            aria-label={s.form.notes}
            placeholder={s.form.notesPlaceholder}
            maxLength={300}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>

        {error && (
          <Notice tone="error" title={s.form.cantSave}>
            {error}
          </Notice>
        )}

        <Button type="submit" full disabled={!canSave} icon={saving ? <Spinner /> : <CircleCheck className="size-4" />}>
          {saving ? s.form.saving : editing ? s.form.saveChanges : fix?.source === "demo" ? s.form.saveDemo : s.form.save}
        </Button>
      </div>
    </form>
  );
}
