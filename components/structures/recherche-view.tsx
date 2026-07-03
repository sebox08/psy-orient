"use client";

import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StructureCard } from "@/components/structures/structure-card";
import { useStructures } from "@/lib/hooks/use-structures";
import { NEEDS, type AgeRange } from "@/types/database";
import { cn } from "@/lib/utils/cn";

const AGE_OPTIONS: { value: AgeRange; label: string }[] = [
  { value: "0-11", label: "0-11 ans" },
  { value: "12-17", label: "12-17 ans" },
  { value: "18-65", label: "18-65 ans" },
  { value: "65+", label: "+65 ans" },
];

export function RechercheView() {
  const [query, setQuery] = useState("");
  const [needSlug, setNeedSlug] = useState<string | undefined>();
  const [ageRange, setAgeRange] = useState<AgeRange | undefined>();
  const [showFilters, setShowFilters] = useState(false);

  const { data: structures, isLoading } = useStructures({ query: query || undefined, needSlug });

  const filtered = (structures ?? []).filter((s) => {
    if (!ageRange) return true;
    const [min, max] = ageBounds(ageRange);
    return s.age_max >= min && s.age_min <= max;
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-foreground">Rechercher une structure</h1>
      <p className="mt-1 text-sm text-muted-foreground">Par nom, commune, besoin ou tranche d'âge.</p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Nom de structure ou commune…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-11"
          />
        </div>
        <Button variant="outline" onClick={() => setShowFilters((v) => !v)}>
          <SlidersHorizontal className="h-4 w-4" />
          Filtres
        </Button>
      </div>

      {showFilters && (
        <div className="mt-4 grid gap-4 rounded-3xl border border-border bg-card p-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-semibold">Besoin</p>
            <div className="flex flex-wrap gap-2">
              {NEEDS.slice(0, 8).map((n) => (
                <button
                  key={n.slug}
                  onClick={() => setNeedSlug(needSlug === n.slug ? undefined : n.slug)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    needSlug === n.slug
                      ? "border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/30"
                      : "border-border hover:bg-muted"
                  )}
                >
                  {n.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">Âge</p>
            <div className="flex flex-wrap gap-2">
              {AGE_OPTIONS.map((a) => (
                <button
                  key={a.value}
                  onClick={() => setAgeRange(ageRange === a.value ? undefined : a.value)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    ageRange === a.value
                      ? "border-secondary-500 bg-secondary-50 text-secondary-700 dark:bg-secondary-900/30"
                      : "border-border hover:bg-muted"
                  )}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="mt-6">
        {isLoading ? (
          <p className="text-center text-muted-foreground">Recherche en cours…</p>
        ) : filtered.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {filtered.map((s) => (
              <StructureCard key={s.id} structure={s} />
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-muted-foreground">Aucune structure ne correspond à votre recherche.</p>
        )}
      </div>
    </div>
  );
}

function ageBounds(range: AgeRange): [number, number] {
  switch (range) {
    case "0-11":
      return [0, 11];
    case "12-17":
      return [12, 17];
    case "18-65":
      return [18, 65];
    case "65+":
      return [66, 120];
  }
}
