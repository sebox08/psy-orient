import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET /api/stats — statistiques agrégées pour le dashboard admin.
export async function GET() {
  const supabase = await createClient();

  const { data: logs } = await supabase.from("logs").select("*").order("created_at", { ascending: false }).limit(5000);

  const rows = logs ?? [];

  const searchCount = rows.filter((l) => l.event_type === "search" || l.event_type === "orientation_completed").length;

  const cityCounts: Record<string, number> = {};
  rows.forEach((l) => {
    if (l.city) cityCounts[l.city] = (cityCounts[l.city] ?? 0) + 1;
  });
  const topCities = Object.entries(cityCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([city, count]) => ({ city, count }));

  const structureCounts: Record<string, number> = {};
  rows.forEach((l) => {
    if (l.event_type === "structure_view" && l.structure_id) {
      structureCounts[l.structure_id] = (structureCounts[l.structure_id] ?? 0) + 1;
    }
  });
  const topStructureIds = Object.entries(structureCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([id, count]) => ({ id, count }));

  let topStructures: { id: string; name: string; count: number }[] = [];
  if (topStructureIds.length > 0) {
    const { data: structs } = await supabase
      .from("structures")
      .select("id, name")
      .in("id", topStructureIds.map((s) => s.id));
    topStructures = topStructureIds.map((s) => ({
      ...s,
      name: structs?.find((st) => st.id === s.id)?.name ?? "Structure supprimée",
    }));
  }

  const ageCounts: Record<string, number> = {};
  rows.forEach((l) => {
    if (l.age_range) ageCounts[l.age_range] = (ageCounts[l.age_range] ?? 0) + 1;
  });

  const needCounts: Record<string, number> = {};
  rows.forEach((l) => {
    if (l.need_slug) needCounts[l.need_slug] = (needCounts[l.need_slug] ?? 0) + 1;
  });

  return NextResponse.json({
    totalEvents: rows.length,
    searchCount,
    topCities,
    topStructures,
    byAge: ageCounts,
    byNeed: needCounts,
  });
}
