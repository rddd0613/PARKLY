import { useEffect } from "react";
import { Circle, MapContainer, Marker, Polyline, TileLayer, ZoomControl, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import type { LatLng } from "../types";
import { cn } from "./ui";

export const RIYADH: LatLng = { lat: 24.7136, lng: 46.6753 };

const userIcon = L.divIcon({
  className: "",
  html: '<span class="block size-5 rounded-full border-[3px] border-white bg-forest-700 shadow-[0_0_0_6px_rgb(30_77_59_/_0.2)]"></span>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const carIcon = L.divIcon({
  className: "",
  html: `<span class="grid size-11 place-items-center rounded-full border-[3px] border-white bg-forest-700 text-ivory-50 shadow-lg">
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8"></path>
      <path d="M7 14h.01"></path><path d="M17 14h.01"></path>
      <rect width="18" height="8" x="3" y="10" rx="2"></rect>
      <path d="M5 18v2"></path><path d="M19 18v2"></path>
    </svg>
  </span>`,
  iconSize: [44, 44],
  iconAnchor: [22, 22],
});

function MapController({ focus, fitTo }: { focus?: LatLng | null; fitTo?: LatLng[] }) {
  const map = useMap();
  const fitKey = fitTo?.map((point) => `${point.lat.toFixed(6)},${point.lng.toFixed(6)}`).join("|") ?? "";

  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 150);
    return () => clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    if (focus) map.flyTo([focus.lat, focus.lng], Math.max(map.getZoom(), 17), { duration: 0.8 });
  }, [focus, map]);

  useEffect(() => {
    if (!fitTo || fitTo.length < 2) return;
    const bounds = L.latLngBounds(fitTo.map((point) => [point.lat, point.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [70, 70], maxZoom: 18 });
  }, [fitKey, map]);

  return null;
}

function TapToMove({ onPick }: { onPick: (position: LatLng) => void }) {
  useMapEvents({
    click(event) {
      onPick({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });
  return null;
}

type MapViewProps = {
  user?: (LatLng & { accuracy: number | null }) | null;
  car?: LatLng | null;
  focus?: LatLng | null;
  fitTo?: LatLng[];
  showRoute?: boolean;
  draggableCar?: boolean;
  onCarMove?: (position: LatLng) => void;
  interactive?: boolean;
  underHeader?: boolean;
  initialZoom?: number;
  className?: string;
};

export default function MapView({
  user,
  car,
  focus,
  fitTo,
  showRoute,
  draggableCar,
  onCarMove,
  interactive = true,
  underHeader,
  initialZoom = 17,
  className,
}: MapViewProps) {
  const start = focus ?? car ?? user ?? RIYADH;

  return (
    <MapContainer
      center={[start.lat, start.lng]}
      zoom={initialZoom}
      zoomControl={false}
      dragging={interactive}
      touchZoom={interactive}
      scrollWheelZoom={interactive}
      doubleClickZoom={interactive}
      boxZoom={interactive}
      keyboard={interactive}
      className={cn("h-full w-full", underHeader && "map-under-header", className)}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      {interactive && <ZoomControl position="topright" />}
      <MapController focus={focus} fitTo={fitTo} />
      {draggableCar && onCarMove && <TapToMove onPick={onCarMove} />}

      {user && user.accuracy !== null && (
        <Circle
          center={[user.lat, user.lng]}
          radius={user.accuracy}
          interactive={false}
          pathOptions={{ color: "#2f6b52", weight: 1, fillColor: "#2f6b52", fillOpacity: 0.12 }}
        />
      )}
      {user && <Marker position={[user.lat, user.lng]} icon={userIcon} interactive={false} />}

      {showRoute && user && car && (
        <Polyline
          positions={[
            [user.lat, user.lng],
            [car.lat, car.lng],
          ]}
          interactive={false}
          pathOptions={{ color: "#1e4d3b", weight: 3, dashArray: "2 8", lineCap: "round" }}
        />
      )}

      {car && (
        <Marker
          position={[car.lat, car.lng]}
          icon={carIcon}
          draggable={draggableCar}
          keyboard={false}
          eventHandlers={{
            dragend(event) {
              const position = (event.target as L.Marker).getLatLng();
              onCarMove?.({ lat: position.lat, lng: position.lng });
            },
          }}
        />
      )}
    </MapContainer>
  );
}
