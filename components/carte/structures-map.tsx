"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";
import Link from "next/link";
import "leaflet/dist/leaflet.css";
import type { Structure } from "@/types/database";

// Icônes de marqueurs colorées selon le type de structure :
// vert = structure standard, bleu = spécialisée, rouge = urgence.
function buildIcon(color: string) {
  return L.divIcon({
    className: "",
    html: `<span style="display:block;width:16px;height:16px;border-radius:9999px;background:${color};border:3px solid white;box-shadow:0 1px 6px rgba(0,0,0,0.35)"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

const ICONS = {
  urgence: buildIcon("#E53935"),
  standard: buildIcon("#1E88E5"),
  specialise: buildIcon("#43A047"),
};

function iconFor(structure: Structure) {
  if (structure.is_emergency_structure) return ICONS.urgence;
  if (["CMP", "Reseau_ville"].includes(structure.type)) return ICONS.standard;
  return ICONS.specialise;
}

function FitBounds({ structures }: { structures: Structure[] }) {
  const map = useMap();
  useEffect(() => {
    if (structures.length === 0) return;
    const bounds = L.latLngBounds(structures.map((s) => [s.latitude, s.longitude]));
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
  }, [structures, map]);
  return null;
}

export function StructuresMap({
  structures,
  center,
  height = "500px",
}: {
  structures: Structure[];
  center?: { lat: number; lng: number };
  height?: string;
}) {
  const defaultCenter: [number, number] = center ? [center.lat, center.lng] : [49.25, 4.03]; // Reims par défaut

  return (
    <div style={{ height }} className="overflow-hidden rounded-3xl border border-border">
      <MapContainer center={defaultCenter} zoom={11} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {structures.map((s) => (
          <Marker key={s.id} position={[s.latitude, s.longitude]} icon={iconFor(s)}>
            <Popup>
              <div className="text-sm">
                <p className="font-semibold">{s.name}</p>
                <p className="text-muted-foreground">{s.address}, {s.city}</p>
                <Link href={`/structure/${s.id}`} className="mt-1 inline-block text-primary-600 underline">
                  Voir la fiche
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
        <FitBounds structures={structures} />
      </MapContainer>
    </div>
  );
}
