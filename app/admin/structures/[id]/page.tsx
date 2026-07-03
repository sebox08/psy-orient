import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { StructureForm } from "@/components/admin/structure-form";

export const metadata = { title: "Modifier une structure", robots: { index: false } };

export default async function EditStructurePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: structure } = await supabase.from("structures").select("*").eq("id", id).single();

  if (!structure) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">Modifier « {structure.name} »</h1>
      <StructureForm structure={structure} />
    </div>
  );
}
