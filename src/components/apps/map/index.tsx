"use client";

import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import { places } from "@/content/places";

const CENTER: [number, number] = [27.85, 77.7];

export default function MapApp() {
  return (
    <div className="flex h-full flex-col gap-2 p-2">
      <p className="px-1 text-xs text-[var(--os-fg-muted)]">
        Where I&apos;ve worked and studied.
      </p>
      <div className="min-h-0 flex-1 overflow-hidden rounded-md border border-[var(--os-border)]">
        <MapContainer
          center={CENTER}
          zoom={7}
          scrollWheelZoom={false}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {places.map((place) => (
            <CircleMarker
              key={place.label}
              center={[place.lat, place.lng]}
              radius={9}
              pathOptions={{
                color: "#3b4de0",
                fillColor: "#3b4de0",
                fillOpacity: 0.85,
              }}
            >
              <Popup>
                <p className="font-medium">{place.label}</p>
                <p>{place.sublabel}</p>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
