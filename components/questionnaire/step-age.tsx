"use client";

import { Baby, User, Users, UserRound } from "lucide-react";
import { OptionGrid, type Option } from "@/components/questionnaire/option-grid";
import type { AgeRange } from "@/types/database";

const OPTIONS: Option<AgeRange>[] = [
  { value: "0-11", label: "0 – 11 ans", description: "Enfant", icon: Baby },
  { value: "12-17", label: "12 – 17 ans", description: "Adolescent", icon: User },
  { value: "18-65", label: "18 – 65 ans", description: "Adulte", icon: Users },
  { value: "65+", label: "+ 65 ans", description: "Senior", icon: UserRound },
];

export function StepAge({
  value,
  onChange,
}: {
  value: AgeRange | null;
  onChange: (v: AgeRange) => void;
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold">Quel est l'âge concerné ?</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Cette information permet d'orienter vers des structures adaptées à chaque tranche d'âge.
      </p>
      <OptionGrid options={OPTIONS} value={value} onChange={onChange} columns={2} className="mt-6" />
    </div>
  );
}
