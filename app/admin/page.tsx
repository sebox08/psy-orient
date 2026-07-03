import Link from "next/link";
import { Building2, GitBranch, Users, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Tableau de bord", robots: { index: false } };

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [{ count: structuresCount }, { count: rulesCount }, { count: usersCount }, { count: searchesCount }] =
    await Promise.all([
      supabase.from("structures").select("*", { count: "exact", head: true }),
      supabase.from("orientation_rules").select("*", { count: "exact", head: true }),
      supabase.from("users").select("*", { count: "exact", head: true }),
      supabase.from("logs").select("*", { count: "exact", head: true }).eq("event_type", "search"),
    ]);

  const cards = [
    { label: "Structures référencées", value: structuresCount ?? 0, icon: Building2, href: "/admin/structures" },
    { label: "Règles d'orientation actives", value: rulesCount ?? 0, icon: GitBranch, href: "/admin/regles" },
    { label: "Utilisateurs enregistrés", value: usersCount ?? 0, icon: Users, href: "/admin/utilisateurs" },
    { label: "Recherches effectuées", value: searchesCount ?? 0, icon: Search, href: "/admin/stats" },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">Tableau de bord</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href}>
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{c.label}</CardTitle>
                <c.icon className="h-4 w-4 text-primary-500" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{c.value}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
