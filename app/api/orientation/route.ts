import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildOrientationResult } from "@/lib/orientation-engine";
import { haversineDistanceKm } from "@/lib/utils/geo";
import type { AgeRange, OrientationRule, Preference, Structure } from "@/types/database";

// GET /api/orientation?age=18-65&besoin=anxiete&urgence=false&preference=proximite&lat=..&lng=..
// Calcule et retourne le résultat d'orientation à partir des règles stockées en base.
// Aucune règle métier n'est codée en dur ici : ce endpoint se contente d'évaluer
// les données de la table `orientation_rules`.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const ageRange = searchParams.get("age") as AgeRange | null;
  const needSlug = searchParams.get("besoin");
  const isUrgent = searchParams.get("urgence") === "true";
  const preference = (searchParams.get("preference") as Preference | null) ?? "peu_importe";
  const lat = searchParams.get("lat") ? Number(searchParams.get("lat")) : null;
  const lng = searchParams.get("lng") ? Number(searchParams.get("lng")) : null;

  if (!ageRange || !needSlug) {
    return NextResponse.json(
      { error: "Les paramètres 'age' et 'besoin' sont requis." },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data: rules, error: rulesError } = await supabase
    .from("orientation_rules")
    .select("*")
    .eq("is_active", true)
    .order("priority", { ascending: false });

  if (rulesError) {
    return NextResponse.json({ error: rulesError.message }, { status: 500 });
  }

  const { data: structuresData, error: structuresError } = await supabase
    .from("structures")
    .select("*, structure_services(service_id, services(slug))")
    .eq("is_published", true);

  if (structuresError) {
    return NextResponse.json({ error: structuresError.message }, { status: 500 });
  }

  const structures: Structure[] = (structuresData ?? []).map((s: any) => ({
    ...s,
    distance_km: lat !== null && lng !== null ? haversineDistanceKm(lat, lng, s.latitude, s.longitude) : undefined,
  }));

  const result = buildOrientationResult(
    (rules ?? []) as OrientationRule[],
    structures,
    {
      ageRange,
      needSlug: needSlug as any,
      isUrgent,
      preference,
      location: lat !== null && lng !== null ? { city: "", postalCode: "", lat, lng } : null,
    }
  );

  // Log anonyme à des fins statistiques (n'échoue jamais la requête principale)
  await supabase.from("logs").insert({
    event_type: "orientation_completed",
    age_range: ageRange,
    need_slug: needSlug,
    is_urgent: isUrgent,
    metadata: { preference, matched_rule_id: result.matchedRule?.id ?? null },
  });

  return NextResponse.json(result);
}
