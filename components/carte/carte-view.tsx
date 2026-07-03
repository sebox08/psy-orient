"use client";

import { LocateFixed } from "lucide-react";
import { StructuresMapClient } from "@/components/carte/map-loader";
import { Button } from "@/components/ui/button";
import { useStructures } from "@/lib/hooks/use-structures";
import { useGeolocation } from "@/lib/hooks/use-geolocation";

export function CarteView() {
  const { coords, requestLocation, status } = useGeolocation();
  const { data: structures, isLoading } = useStructures({ lat: coords?.lat, lng: coords?.lng });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Carte des structures</h1>
          <p className="text-sm text-muted-foreground">
            {isLoading ? "Chargement…" : `${structures?.length ?? 0} structures affichées`}
          </p>
        </div>
        <Button variant="outline" onClick={requestLocation} disabled={status === "loading"}>
          <LocateFixed className="h-4 w-4" />
          {status === "loading" ? "Localisation…" : "Me localiser"}
        </Button>
      </div>

      <StructuresMapClient structures={structures ?? []} center={coords ?? undefined} height="600px" />

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-urgence-500" /> Urgence
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-primary-500" /> CMP / Réseau de ville
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-secondary-500" /> Structure spécialisée
        </span>
      </div>
    </div>
  );
}
