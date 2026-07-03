"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Row {
  id: string;
  name: string;
  type: string;
  city: string;
  is_published: boolean;
  is_emergency_structure: boolean;
}

export function StructuresAdminTable({ structures }: { structures: Row[] }) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const togglePublish = async (row: Row) => {
    setPendingId(row.id);
    const supabase = createClient();
    await supabase.from("structures").update({ is_published: !row.is_published }).eq("id", row.id);
    setPendingId(null);
    router.refresh();
  };

  const remove = async (row: Row) => {
    if (!confirm(`Supprimer définitivement "${row.name}" ?`)) return;
    setPendingId(row.id);
    const supabase = createClient();
    await supabase.from("structures").delete().eq("id", row.id);
    setPendingId(null);
    router.refresh();
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted text-left text-xs uppercase text-muted-foreground">
          <tr>
            <th className="px-4 py-3">Nom</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Commune</th>
            <th className="px-4 py-3">Statut</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {structures.map((row) => (
            <tr key={row.id} className="hover:bg-muted/50">
              <td className="px-4 py-3 font-medium">{row.name}</td>
              <td className="px-4 py-3">
                <Badge variant={row.is_emergency_structure ? "urgence" : "outline"}>{row.type}</Badge>
              </td>
              <td className="px-4 py-3 text-muted-foreground">{row.city}</td>
              <td className="px-4 py-3">
                <Badge variant={row.is_published ? "secondary" : "outline"}>
                  {row.is_published ? "Publiée" : "Brouillon"}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={pendingId === row.id}
                    onClick={() => togglePublish(row)}
                    aria-label="Publier / dépublier"
                  >
                    {row.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button variant="ghost" size="icon" asChild aria-label="Modifier">
                    <Link href={`/admin/structures/${row.id}`}>
                      <Pencil className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={pendingId === row.id}
                    onClick={() => remove(row)}
                    aria-label="Supprimer"
                  >
                    <Trash2 className="h-4 w-4 text-urgence-600" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
          {structures.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                Aucune structure enregistrée.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
