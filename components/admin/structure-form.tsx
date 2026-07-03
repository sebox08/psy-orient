"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { structureSchema, type StructureFormValues } from "@/lib/validations/questionnaire";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import type { Structure } from "@/types/database";

const STRUCTURE_TYPES = [
  "CMP", "CATTP", "CMPP", "Hopital", "Hopital_jour", "Clinique",
  "Maison_des_adolescents", "Urgences_psychiatriques", "Centre_addictologie",
  "CAMSP", "ESAT", "SAVS", "Reseau_ville", "Autre",
];

export function StructureForm({ structure }: { structure?: Structure }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StructureFormValues>({
    resolver: zodResolver(structureSchema),
    defaultValues: structure
      ? {
          name: structure.name,
          type: structure.type,
          address: structure.address,
          postal_code: structure.postal_code,
          city: structure.city,
          latitude: structure.latitude,
          longitude: structure.longitude,
          phone: structure.phone ?? "",
          email: structure.email ?? "",
          website: structure.website ?? "",
          age_min: structure.age_min,
          age_max: structure.age_max,
          description: structure.description ?? "",
          pmr_accessible: structure.pmr_accessible,
          parking: structure.parking,
          appointment_required: structure.appointment_required,
          is_emergency_structure: structure.is_emergency_structure,
          is_published: structure.is_published,
        }
      : {
          age_min: 0,
          age_max: 120,
          pmr_accessible: false,
          parking: false,
          appointment_required: true,
          is_emergency_structure: false,
          is_published: true,
          type: "CMP",
        },
  });

  const onSubmit = async (values: StructureFormValues) => {
    setLoading(true);
    setServerError(null);
    const supabase = createClient();

    const payload = { ...values, email: values.email || null, website: values.website || null };

    const { error } = structure
      ? await supabase.from("structures").update(payload).eq("id", structure.id)
      : await supabase.from("structures").insert(payload);

    setLoading(false);

    if (error) {
      setServerError(error.message);
      return;
    }

    router.push("/admin/structures");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 rounded-3xl border border-border bg-card p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nom" error={errors.name?.message}>
          <Input {...register("name")} />
        </Field>
        <Field label="Type" error={errors.type?.message}>
          <select {...register("type")} className="h-12 w-full rounded-2xl border border-border bg-background px-4 text-sm">
            {STRUCTURE_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field label="Adresse" error={errors.address?.message}>
          <Input {...register("address")} />
        </Field>
        <Field label="Code postal" error={errors.postal_code?.message}>
          <Input {...register("postal_code")} />
        </Field>
        <Field label="Ville" error={errors.city?.message}>
          <Input {...register("city")} />
        </Field>
        <Field label="Latitude" error={errors.latitude?.message}>
          <Input type="number" step="any" {...register("latitude", { valueAsNumber: true })} />
        </Field>
        <Field label="Longitude" error={errors.longitude?.message}>
          <Input type="number" step="any" {...register("longitude", { valueAsNumber: true })} />
        </Field>
        <Field label="Téléphone">
          <Input {...register("phone")} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <Input type="email" {...register("email")} />
        </Field>
        <Field label="Site internet" error={errors.website?.message}>
          <Input {...register("website")} />
        </Field>
        <Field label="Âge minimum" error={errors.age_min?.message}>
          <Input type="number" {...register("age_min", { valueAsNumber: true })} />
        </Field>
        <Field label="Âge maximum" error={errors.age_max?.message}>
          <Input type="number" {...register("age_max", { valueAsNumber: true })} />
        </Field>
      </div>

      <Field label="Description">
        <textarea
          {...register("description")}
          rows={4}
          className="w-full rounded-2xl border border-border bg-background p-4 text-sm"
        />
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Checkbox label="Accessible PMR" {...register("pmr_accessible")} />
        <Checkbox label="Parking disponible" {...register("parking")} />
        <Checkbox label="Rendez-vous requis" {...register("appointment_required")} />
        <Checkbox label="Structure d'urgence" {...register("is_emergency_structure")} />
        <Checkbox label="Publiée (visible du public)" {...register("is_published")} />
      </div>

      {serverError && <p className="text-sm text-urgence-600">{serverError}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={loading}>
          {loading ? "Enregistrement…" : structure ? "Mettre à jour" : "Créer la structure"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Annuler
        </Button>
      </div>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-urgence-600">{error}</p>}
    </div>
  );
}

function Checkbox({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" className="h-4 w-4 rounded border-border text-primary-600" {...props} />
      {label}
    </label>
  );
}
