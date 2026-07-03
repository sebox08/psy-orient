"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { NEEDS, type NeedSlug } from "@/types/database";
import { cn } from "@/lib/utils/cn";
import { Check } from "lucide-react";

export function StepNeed({
  value,
  onChange,
}: {
  value: NeedSlug | null;
  onChange: (v: NeedSlug) => void;
}) {
  const [search, setSearch] = useState("");

  const filtered = NEEDS.filter((n) => n.label.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <h2 className="text-2xl font-bold">Quel est le besoin ?</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Sélectionnez la situation qui correspond le mieux, pour vous ou pour la personne accompagnée.
      </p>

      <div className="relative mt-6">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Rechercher un besoin…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-11"
        />
      </div>

      <div role="radiogroup" className="mt-4 grid max-h-[360px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
        {filtered.map((need) => {
          const selected = value === need.slug;
          return (
            <button
              key={need.slug}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(need.slug)}
              className={cn(
                "flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition-all",
                selected
                  ? "border-primary-500 bg-primary-50 dark:bg-primary-900/30"
                  : "border-border bg-card hover:border-primary-200 hover:bg-muted"
              )}
            >
              {need.label}
              {selected && <Check className="h-4 w-4 shrink-0 text-primary-500" />}
            </button>
          );
        })}
        {filtered.length === 0 && (
          <p className="col-span-2 py-6 text-center text-sm text-muted-foreground">Aucun besoin ne correspond à votre recherche.</p>
        )}
      </div>
    </div>
  );
}
