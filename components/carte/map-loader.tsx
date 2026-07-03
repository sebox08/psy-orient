"use client";

import dynamic from "next/dynamic";

// Leaflet accède à `window` dès son import : le composant doit être chargé
// uniquement côté client, jamais pré-rendu côté serveur.
export const StructuresMapClient = dynamic(
  () => import("@/components/carte/structures-map").then((mod) => mod.StructuresMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[500px] items-center justify-center rounded-3xl border border-border bg-muted text-sm text-muted-foreground">
        Chargement de la carte…
      </div>
    ),
  }
);
