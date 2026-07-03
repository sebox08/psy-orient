import { z } from "zod";

export const ageRangeSchema = z.enum(["0-11", "12-17", "18-65", "65+"], {
  errorMap: () => ({ message: "Merci de sélectionner une tranche d'âge." }),
});

export const preferenceSchema = z.enum(["proximite", "specialisation", "peu_importe"], {
  errorMap: () => ({ message: "Merci d'indiquer votre préférence." }),
});

export const locationSchema = z.object({
  city: z.string().min(1, "La ville est requise."),
  postalCode: z
    .string()
    .regex(/^\d{5}$/, "Le code postal doit contenir 5 chiffres."),
  lat: z.number().optional(),
  lng: z.number().optional(),
});

export const questionnaireSchema = z.object({
  ageRange: ageRangeSchema,
  needSlug: z.string().min(1, "Merci de sélectionner un besoin."),
  isUrgent: z.boolean(),
  preference: preferenceSchema,
  location: locationSchema.nullable(),
});

export type QuestionnaireFormValues = z.infer<typeof questionnaireSchema>;

// Validation d'une règle d'orientation créée/modifiée depuis l'admin
export const orientationRuleSchema = z.object({
  name: z.string().min(3, "Le nom doit contenir au moins 3 caractères."),
  priority: z.number().int().min(0).max(10000),
  age_min: z.number().int().min(0).max(120).nullable(),
  age_max: z.number().int().min(0).max(120).nullable(),
  need_slugs: z.array(z.string()).nullable(),
  is_urgent: z.boolean().nullable(),
  preference: preferenceSchema.nullable(),
  recommended_structure_types: z.array(z.string()).min(1, "Au moins un type de structure requis."),
  recommended_category_slugs: z.array(z.string()),
  message: z.string().nullable(),
  is_emergency_result: z.boolean(),
  is_active: z.boolean(),
});

// Validation d'une structure créée/modifiée depuis l'admin
export const structureSchema = z.object({
  name: z.string().min(2, "Le nom est requis."),
  type: z.string().min(1, "Le type est requis."),
  address: z.string().min(3, "L'adresse est requise."),
  postal_code: z.string().regex(/^\d{5}$/, "Code postal invalide."),
  city: z.string().min(1, "La ville est requise."),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  phone: z.string().optional().nullable(),
  email: z.string().email("Email invalide.").optional().nullable().or(z.literal("")),
  website: z.string().url("URL invalide.").optional().nullable().or(z.literal("")),
  age_min: z.number().int().min(0).max(120),
  age_max: z.number().int().min(0).max(120),
  description: z.string().optional().nullable(),
  pmr_accessible: z.boolean(),
  parking: z.boolean(),
  appointment_required: z.boolean(),
  is_emergency_structure: z.boolean(),
  is_published: z.boolean(),
});

export type StructureFormValues = z.infer<typeof structureSchema>;
