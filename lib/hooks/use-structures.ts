"use client";

import { useQuery } from "@tanstack/react-query";
import type { Structure } from "@/types/database";

interface UseStructuresParams {
  lat?: number;
  lng?: number;
  needSlug?: string;
  query?: string;
  territoryId?: string;
}

async function fetchStructures(params: UseStructuresParams): Promise<Structure[]> {
  const search = new URLSearchParams();
  if (params.lat !== undefined) search.set("lat", String(params.lat));
  if (params.lng !== undefined) search.set("lng", String(params.lng));
  if (params.needSlug) search.set("need", params.needSlug);
  if (params.query) search.set("q", params.query);
  if (params.territoryId) search.set("territory", params.territoryId);

  const res = await fetch(`/api/structures?${search.toString()}`);
  if (!res.ok) throw new Error("Impossible de charger les structures.");
  const data = await res.json();
  return data.structures as Structure[];
}

// Hook réutilisable pour interroger la liste des structures (recherche, carte, orientation).
export function useStructures(params: UseStructuresParams) {
  return useQuery({
    queryKey: ["structures", params],
    queryFn: () => fetchStructures(params),
    staleTime: 60_000,
  });
}

async function fetchStructureById(id: string): Promise<Structure> {
  const res = await fetch(`/api/structures/${id}`);
  if (!res.ok) throw new Error("Structure introuvable.");
  const data = await res.json();
  return data.structure as Structure;
}

export function useStructure(id: string) {
  return useQuery({
    queryKey: ["structure", id],
    queryFn: () => fetchStructureById(id),
    enabled: Boolean(id),
  });
}
