"use client";

import { MapPin, Sparkles, Shuffle } from "lucide-react";
import { OptionGrid, type Option } from "@/components/questionnaire/option-grid";
import type { Preference } from "@/types/database";

const OPTIONS: Option<Preference>[] = [
  { value: "proximite", label: "La plus proche", description: "Privilégier la distance", icon: MapPin },
  { value: "specialisation", label: "La plus spécialisée", description: "Privilégier l'expertise", icon: Sparkles },
  { value: "peu_importe", label: "Peu importe", description: "Laissez-nous choisir pour vous", icon: Shuffle },
];

export function StepPreference({
  value,
  onChange,
}: {
  value: Preference | null;
  onChange: (v: Preference) => void;
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold">Une préférence pour la structure ?</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Cela nous aide à trier les résultats les plus pertinents pour vous.
      </p>
      <OptionGrid options={OPTIONS} value={value} onChange={onChange} columns={1} className="mt-6" />
    </div>
  );
}
