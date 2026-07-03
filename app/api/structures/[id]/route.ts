import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET /api/structures/[id] — fiche complète d'une structure (services, horaires, docs, photos)
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("structures")
    .select(
      "*, structure_services(services(*)), opening_hours(*), documents(*), photos(*)"
    )
    .eq("id", id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Structure introuvable." }, { status: 404 });
  }

  const structure = {
    ...data,
    services: (data.structure_services ?? []).map((rel: any) => rel.services).filter(Boolean),
  };

  // Log de consultation à des fins statistiques
  await supabase.from("logs").insert({
    event_type: "structure_view",
    structure_id: id,
  });

  return NextResponse.json({ structure });
}
