import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { StructuresAdminTable } from "@/components/admin/structures-admin-table";

export const metadata = { title: "Gestion des structures", robots: { index: false } };

export default async function AdminStructuresPage() {
  const supabase = await createClient();
  const { data: structures } = await supabase
    .from("structures")
    .select("id, name, type, city, is_published, is_emergency_structure")
    .order("name");

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Structures</h1>
        <Button asChild size="sm">
          <Link href="/admin/structures/nouvelle">
            <Plus className="h-4 w-4" /> Nouvelle structure
          </Link>
        </Button>
      </div>
      <StructuresAdminTable structures={structures ?? []} />
    </div>
  );
}
