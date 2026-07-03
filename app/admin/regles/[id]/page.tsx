import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OrientationRuleForm } from "@/components/admin/orientation-rule-form";

export const metadata = { title: "Modifier une règle", robots: { index: false } };

export default async function EditReglePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: rule } = await supabase.from("orientation_rules").select("*").eq("id", id).single();

  if (!rule) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">Modifier « {rule.name} »</h1>
      <OrientationRuleForm rule={rule} />
    </div>
  );
}
