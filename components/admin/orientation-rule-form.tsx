"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { NEEDS, type OrientationRule } from "@/types/database";

const STRUCTURE_TYPES = [
  "CMP", "CATTP", "CMPP", "Hopital", "Hopital_jour", "Clinique",
  "Maison_des_adolescents", "Urgences_psychiatriques", "Centre_addictologie",
  "CAMSP", "ESAT", "SAVS", "Reseau_ville", "Autre",
];

type FormValues = {
  name: string;
  priority: number;
  age_min: number | null;
  age_max: number | null;
  need_slugs: string[];
  is_urgent: "indifferent" | "oui" | "non";
  preference: "proximite" | "specialisation" | "peu_importe";
  recommended_structure_types: string[];
  message: string;
  is_emergency_result: boolean;
  is_active: boolean;
};

export function OrientationRuleForm({ rule }: { rule?: OrientationRule }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, control } = useForm<FormValues>({
    defaultValues: rule
      ? {
          name: rule.name,
          priority: rule.priority,
          age_min: rule.age_min,
          age_max: rule.age_max,
          need_slugs: rule.need_slugs ?? [],
          is_urgent: rule.is_urgent === null ? "indifferent" : rule.is_urgent ? "oui" : "non",
          preference: rule.preference ?? "peu_importe",
          recommended_structure_types: rule.recommended_structure_types,
          message: rule.message ?? "",
          is_emergency_result: rule.is_emergency_result,
          is_active: rule.is_active,
        }
      : {
          priority: 50,
          need_slugs: [],
          is_urgent: "indifferent",
          preference: "peu_importe",
          recommended_structure_types: [],
          is_emergency_result: false,
          is_active: true,
        },
  });

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    setServerError(null);
    const supabase = createClient();

    const payload = {
      name: values.name,
      priority: Number(values.priority),
      age_min: values.age_min === null || Number.isNaN(values.age_min) ? null : Number(values.age_min),
      age_max: values.age_max === null || Number.isNaN(values.age_max) ? null : Number(values.age_max),
      need_slugs: values.need_slugs.length > 0 ? values.need_slugs : null,
      is_urgent: values.is_urgent === "indifferent" ? null : values.is_urgent === "oui",
      preference: values.preference,
      recommended_structure_types: values.recommended_structure_types,
      recommended_category_slugs: [],
      message: values.message || null,
      is_emergency_result: values.is_emergency_result,
      is_active: values.is_active,
    };

    const { error } = rule
      ? await supabase.from("orientation_rules").update(payload).eq("id", rule.id)
      : await supabase.from("orientation_rules").insert(payload);

    setLoading(false);
    if (error) {
      setServerError(error.message);
      return;
    }
    router.push("/admin/regles");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 rounded-3xl border border-border bg-card p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Nom de la règle</Label>
          <Input {...register("name", { required: true })} />
        </div>
        <div className="space-y-1.5">
          <Label>Priorité (plus élevé = évalué en premier)</Label>
          <Input type="number" {...register("priority", { valueAsNumber: true })} />
        </div>
        <div className="space-y-1.5">
          <Label>Âge minimum (vide = indifférent)</Label>
          <Input type="number" {...register("age_min", { valueAsNumber: true })} />
        </div>
        <div className="space-y-1.5">
          <Label>Âge maximum (vide = indifférent)</Label>
          <Input type="number" {...register("age_max", { valueAsNumber: true })} />
        </div>
        <div className="space-y-1.5">
          <Label>Urgence</Label>
          <select {...register("is_urgent")} className="h-12 w-full rounded-2xl border border-border bg-background px-4 text-sm">
            <option value="indifferent">Indifférent</option>
            <option value="oui">Urgent uniquement</option>
            <option value="non">Non urgent uniquement</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label>Préférence</Label>
          <select {...register("preference")} className="h-12 w-full rounded-2xl border border-border bg-background px-4 text-sm">
            <option value="peu_importe">Peu importe</option>
            <option value="proximite">Proximité</option>
            <option value="specialisation">Spécialisation</option>
          </select>
        </div>
      </div>

      <div>
        <Label>Besoins concernés (vide = tous)</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {NEEDS.map((need) => (
            <Controller
              key={need.slug}
              name="need_slugs"
              control={control}
              render={({ field }) => {
                const checked = field.value?.includes(need.slug);
                return (
                  <button
                    type="button"
                    onClick={() =>
                      field.onChange(
                        checked ? field.value.filter((v) => v !== need.slug) : [...(field.value ?? []), need.slug]
                      )
                    }
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      checked
                        ? "border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/30"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    {need.label}
                  </button>
                );
              }}
            />
          ))}
        </div>
      </div>

      <div>
        <Label>Types de structures recommandés</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {STRUCTURE_TYPES.map((type) => (
            <Controller
              key={type}
              name="recommended_structure_types"
              control={control}
              render={({ field }) => {
                const checked = field.value?.includes(type);
                return (
                  <button
                    type="button"
                    onClick={() =>
                      field.onChange(
                        checked ? field.value.filter((v) => v !== type) : [...(field.value ?? []), type]
                      )
                    }
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      checked
                        ? "border-secondary-500 bg-secondary-50 text-secondary-700 dark:bg-secondary-900/30"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    {type}
                  </button>
                );
              }}
            />
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Message affiché à l'utilisateur</Label>
        <textarea
          {...register("message")}
          rows={3}
          className="w-full rounded-2xl border border-border bg-background p-4 text-sm"
        />
      </div>

      <div className="flex gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4 rounded border-border" {...register("is_emergency_result")} />
          Résultat d'urgence (affiche SAMU / urgences)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4 rounded border-border" {...register("is_active")} />
          Règle active
        </label>
      </div>

      {serverError && <p className="text-sm text-urgence-600">{serverError}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={loading}>
          {loading ? "Enregistrement…" : rule ? "Mettre à jour" : "Créer la règle"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
