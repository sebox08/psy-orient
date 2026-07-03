"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Territory } from "@/types/database";

export function TerritoriesAdminTable({ territories }: { territories: Territory[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [region, setRegion] = useState("");
  const [loading, setLoading] = useState(false);

  const addTerritory = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    await supabase.from("territories").insert({ name, code, region: region || null });
    setName("");
    setCode("");
    setRegion("");
    setLoading(false);
    router.refresh();
  };

  const remove = async (id: string) => {
    if (!confirm("Supprimer ce territoire ?")) return;
    const supabase = createClient();
    await supabase.from("territories").delete().eq("id", id);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={addTerritory} className="flex flex-wrap gap-3 rounded-3xl border border-border bg-card p-5">
        <Input placeholder="Nom (ex: Ardennes)" value={name} onChange={(e) => setName(e.target.value)} required className="max-w-[200px]" />
        <Input placeholder="Code (ex: 08)" value={code} onChange={(e) => setCode(e.target.value)} required className="max-w-[120px]" />
        <Input placeholder="Région" value={region} onChange={(e) => setRegion(e.target.value)} className="max-w-[200px]" />
        <Button type="submit" disabled={loading}>
          <Plus className="h-4 w-4" /> Ajouter
        </Button>
      </form>

      <div className="overflow-hidden rounded-3xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Nom</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Région</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {territories.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3 font-medium">{t.name}</td>
                <td className="px-4 py-3">{t.code}</td>
                <td className="px-4 py-3 text-muted-foreground">{t.region}</td>
                <td className="px-4 py-3 text-right">
                  <Button variant="ghost" size="icon" onClick={() => remove(t.id)} aria-label="Supprimer">
                    <Trash2 className="h-4 w-4 text-urgence-600" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
