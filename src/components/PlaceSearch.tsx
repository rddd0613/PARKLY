import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { MapPin, Search, X } from "lucide-react";
import { Spinner } from "./ui";
import { usePreferences } from "../hooks/usePreferences";
import { searchPlaces } from "../lib/geo";
import type { Place } from "../lib/geo";
import type { LatLng } from "../types";

type SearchState = "idle" | "searching" | "done" | "empty" | "error";

export default function PlaceSearch({ near, onPick }: { near: LatLng | null; onPick: (place: Place) => void }) {
  const { s, settings } = usePreferences();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [state, setState] = useState<SearchState>("idle");
  const request = useRef<AbortController | null>(null);
  const picking = useRef(false);
  const nearRef = useRef(near);
  nearRef.current = near;

  async function run(text: string) {
    if (picking.current) {
      picking.current = false;
      return;
    }
    request.current?.abort();
    const trimmed = text.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setState("idle");
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setState("searching");
    try {
      const places = await searchPlaces(trimmed, settings.language, nearRef.current, controller.signal);
      setResults(places);
      setState(places.length ? "done" : "empty");
    } catch {
      if (!controller.signal.aborted) setState("error");
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => run(query), 350);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => () => request.current?.abort(), []);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (state === "done" && results[0]) pick(results[0]);
    else run(query);
  }

  function clear() {
    request.current?.abort();
    setQuery("");
    setResults([]);
    setState("idle");
  }

  function pick(place: Place) {
    request.current?.abort();
    picking.current = true;
    setQuery(place.name);
    setResults([]);
    setState("idle");
    onPick(place);
    (document.activeElement as HTMLElement | null)?.blur();
  }

  return (
    <form onSubmit={submit} role="search" className="relative">
      <div className="flex h-12 items-center gap-2 rounded-full border border-ivory-200 bg-ivory-50 ps-4 pe-1.5 shadow-card focus-within:border-forest-500">
        <button type="submit" aria-label={s.search.go} className="grid shrink-0 place-items-center text-charcoal-500">
          {state === "searching" ? <Spinner className="size-4 text-forest-700" /> : <Search className="size-4" />}
        </button>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={s.search.placeholder}
          aria-label={s.search.placeholder}
          enterKeyHint="search"
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-charcoal-900 outline-none placeholder:text-charcoal-300 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={clear}
            aria-label={s.search.clear}
            className="grid size-9 shrink-0 place-items-center rounded-full text-charcoal-500 hover:bg-ivory-100"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {(state === "done" || state === "empty" || state === "error") && (
        <div className="absolute inset-x-0 top-14 max-h-72 overflow-y-auto rounded-2xl border border-ivory-200 bg-ivory-50 p-1.5 shadow-card">
          {state === "done" &&
            results.map((place) => (
              <button
                key={place.id}
                type="button"
                onClick={() => pick(place)}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-start hover:bg-mint-50"
              >
                <MapPin className="mt-0.5 size-4 shrink-0 text-forest-700" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{place.name}</span>
                  {place.address && <span className="block truncate text-xs text-charcoal-500">{place.address}</span>}
                </span>
              </button>
            ))}
          {state === "empty" && <p className="px-3 py-2.5 text-sm text-charcoal-500">{s.search.empty}</p>}
          {state === "error" && <p className="px-3 py-2.5 text-sm text-danger-700">{s.search.error}</p>}
        </div>
      )}
    </form>
  );
}
