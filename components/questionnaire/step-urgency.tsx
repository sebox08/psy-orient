"use client";

import { AlertTriangle, Clock } from "lucide-react";
import { OptionGrid, type Option } from "@/components/questionnaire/option-grid";

const OPTIONS: Option<"oui" | "non">[] = [
  { value: "oui", label: "Oui, c'est urgent", description: "Danger immédiat ou crise en cours", icon: AlertTriangle },
  { value: "non", label: "Non, ce n'est pas urgent", description: "Je peux attendre un rendez-vous", icon: Clock },
];

export function StepUrgency({
  value,
  onChange,
}: {
  value: boolean | null;
  onChange: (v: boolean) => void;
}) {
  const selected = value === null ? null : value ? "oui" : "non";

  return (
    <div>
      <h2 className="text-2xl font-bold">S'agit-il d'une situation urgente ?</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        En cas de danger immédiat, composez le 15 sans attendre.
      </p>
      <OptionGrid
        options={OPTIONS}
        value={selected}
        onChange={(v) => onChange(v === "oui")}
        columns={1}
        className="mt-6"
      />
    </div>
  );
}
