// Types du domaine, alignés sur le schéma Supabase (supabase/migrations/00001_init_schema.sql)

export type StructureType =
  | "CMP"
  | "CATTP"
  | "CMPP"
  | "Hopital"
  | "Hopital_jour"
  | "Clinique"
  | "Maison_des_adolescents"
  | "Urgences_psychiatriques"
  | "Centre_addictologie"
  | "CAMSP"
  | "ESAT"
  | "SAVS"
  | "Reseau_ville"
  | "Autre";

export type UserRole = "public" | "professionnel" | "admin";

export interface Territory {
  id: string;
  name: string;
  code: string;
  region: string | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  color: string;
  sort_order: number;
}

export interface Service {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
}

export interface OpeningHour {
  id: string;
  structure_id: string;
  day_of_week: number; // 0 = dimanche ... 6 = samedi
  opens_at: string | null;
  closes_at: string | null;
  is_closed: boolean;
}

export interface StructureDocument {
  id: string;
  structure_id: string;
  title: string;
  file_url: string;
  file_type: string;
}

export interface StructurePhoto {
  id: string;
  structure_id: string;
  url: string;
  alt_text: string | null;
  sort_order: number;
}

export interface Structure {
  id: string;
  name: string;
  type: StructureType;
  territory_id: string | null;

  address: string;
  postal_code: string;
  city: string;
  latitude: number;
  longitude: number;

  phone: string | null;
  emergency_phone: string | null;
  email: string | null;
  website: string | null;

  age_min: number;
  age_max: number;
  public_description: string | null;

  description: string | null;
  short_description: string | null;
  photo_url: string | null;
  logo_url: string | null;

  pmr_accessible: boolean;
  parking: boolean;
  public_transport: string | null;
  appointment_url: string | null;
  appointment_required: boolean;

  is_emergency_structure: boolean;
  is_published: boolean;
  is_professional_only_info: string | null;

  created_at: string;
  updated_at: string;

  // Relations optionnellement jointes
  services?: Service[];
  opening_hours?: OpeningHour[];
  documents?: StructureDocument[];
  photos?: StructurePhoto[];
  distance_km?: number;
}

export type Preference = "proximite" | "specialisation" | "peu_importe";

export interface OrientationRule {
  id: string;
  name: string;
  priority: number;
  age_min: number | null;
  age_max: number | null;
  need_slugs: string[] | null;
  is_urgent: boolean | null;
  preference: Preference | null;
  recommended_structure_types: StructureType[];
  recommended_category_slugs: string[];
  message: string | null;
  is_emergency_result: boolean;
  is_active: boolean;
}

// ----------------------------------------------------------------------------
// Questionnaire
// ----------------------------------------------------------------------------

export type AgeRange = "0-11" | "12-17" | "18-65" | "65+";

export const NEEDS = [
  { slug: "premiere-consultation", label: "Première consultation" },
  { slug: "suivi-psychiatrique", label: "Suivi psychiatrique" },
  { slug: "consultation-psychologue", label: "Psychologue" },
  { slug: "depression", label: "Dépression" },
  { slug: "anxiete", label: "Anxiété" },
  { slug: "trouble-bipolaire", label: "Trouble bipolaire" },
  { slug: "schizophrenie", label: "Schizophrénie" },
  { slug: "addiction", label: "Addiction" },
  { slug: "tsa", label: "TSA" },
  { slug: "tdah", label: "TDAH" },
  { slug: "trouble-alimentaire", label: "Trouble alimentaire" },
  { slug: "crise-suicidaire", label: "Crise suicidaire" },
  { slug: "violences", label: "Violences" },
  { slug: "groupe-therapeutique", label: "Groupe thérapeutique" },
  { slug: "hospitalisation", label: "Hospitalisation" },
  { slug: "hospitalisation-jour", label: "Hospitalisation de jour" },
  { slug: "cattp", label: "CATTP" },
  { slug: "cmp", label: "CMP" },
  { slug: "rehabilitation-psychosociale", label: "Réhabilitation psychosociale" },
] as const;

export type NeedSlug = (typeof NEEDS)[number]["slug"];

export interface QuestionnaireAnswers {
  ageRange: AgeRange;
  needSlug: NeedSlug;
  isUrgent: boolean;
  preference: Preference;
  location: { city: string; postalCode: string; lat?: number; lng?: number } | null;
}

export interface OrientationResult {
  matchedRule: OrientationRule | null;
  isEmergency: boolean;
  message: string;
  structures: Structure[];
}
