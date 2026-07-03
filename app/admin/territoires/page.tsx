import { createClient } from "@/lib/supabase/server";
import { TerritoriesAdminTable } from "@/components/admin/territories-admin-table";

export const metadata = { title: "Territoires", robots: { index: false } };

export default async function AdminTerritoriesPage() {
  const supabase = await createClient();
  const { data: territories } = await supabase.from("territories").select("*").order("name");

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">Territoires</h1>
      <TerritoriesAdminTable territories={territories ?? []} />
    </div>
  );
}
