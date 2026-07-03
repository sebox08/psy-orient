import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { haversineDistanceKm } from "@/lib/utils/geo";
import type { Structure } from "@/types/database";

// GET /api/structures?lat=&lng=&need=&q=&territory=
// Recherche multi-critères : par nom, commune, besoin, territoire, avec tri par distance
// si une position est fournie.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat") ? Number(searchParams.get("lat")) : null;
  const lng = searchParams.get("lng") ? Number(searchParams.get("lng")) : null;
  const needSlug = searchParams.get("need");
  const query = searchParams.get("q");
  const territoryId = searchParams.get("territory");
  const ageRange = searchParams.get("age");

  const supabase = await createClient();

  let request_ = supabase
    .from("structures")
    .select(
      "*, structure_services(services(slug, name)), opening_hours(*)"
    )
    .eq("is_published", true);

  if (territoryId) request_ = request_.eq("territory_id", territoryId);
  if (query) {
    request_ = request_.or(`name.ilike.%${query}%,city.ilike.%${query}%`);
  }

  const { data, error } = await request_;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let structures: Structure[] = (data ?? []).map((s: any) => ({
    ...s,
    services: (s.structure_services ?? []).map((rel: any) => rel.services).filter(Boolean),
    distance_km: lat !== null && lng !== null ? haversineDistanceKm(lat, lng, s.latitude, s.longitude) : undefined,
  }));

  if (needSlug) {
    structures = structures.filter((s) => s.services?.some((sv) => sv.slug === needSlug));
  }

  if (ageRange) {
    const [minStr, maxStr] = parseAgeRange(ageRange);
    structures = structures.filter((s) => s.age_max >= minStr && s.age_min <= maxStr);
  }

  if (lat !== null && lng !== null) {
    structures.sort((a, b) => (a.distance_km ?? Infinity) - (b.distance_km ?? Infinity));
  }

  return NextResponse.json({ structures });
}

function parseAgeRange(ageRange: string): [number, number] {
  switch (ageRange) {
    case "0-11":
      return [0, 11];
    case "12-17":
      return [12, 17];
    case "18-65":
      return [18, 65];
    case "65+":
      return [66, 120];
    default:
      return [0, 120];
  }
}
