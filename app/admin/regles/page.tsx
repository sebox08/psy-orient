import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Règles d'orientation", robots: { index: false } };

export default async function AdminRulesPage() {
  const supabase = await createClient();
  const { data: rules } = await supabase
    .from("orientation_rules")
    .select("*")
    .order("priority", { ascending: false });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Règles d'orientation</h1>
          <p className="text-sm text-muted-foreground">
            Évaluées par priorité décroissante. Aucune règle n'est codée en dur : tout se pilote ici.
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/admin/regles/nouvelle">
            <Plus className="h-4 w-4" /> Nouvelle règle
          </Link>
        </Button>
      </div>

      <div className="space-y-3">
        {(rules ?? []).map((rule) => (
          <Link key={rule.id} href={`/admin/regles/${rule.id}`}>
            <Card>
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <span className="font-semibold">{rule.name}</span>
                    <Badge variant="outline">Priorité {rule.priority}</Badge>
                    {rule.is_emergency_result && <Badge variant="urgence">Urgence</Badge>}
                    {!rule.is_active && <Badge variant="outline">Inactive</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {rule.age_min ?? "Tout"}–{rule.age_max ?? "âge"} ans ·{" "}
                    {rule.need_slugs?.length ? rule.need_slugs.join(", ") : "Tout besoin"} ·{" "}
                    {rule.is_urgent === null ? "Urgence indifférente" : rule.is_urgent ? "Urgent" : "Non urgent"}
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
        {(rules ?? []).length === 0 && (
          <p className="py-8 text-center text-muted-foreground">Aucune règle définie pour le moment.</p>
        )}
      </div>
    </div>
  );
}
