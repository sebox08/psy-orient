"use client";

import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface StatsData {
  totalEvents: number;
  searchCount: number;
  topCities: { city: string; count: number }[];
  topStructures: { id: string; name: string; count: number }[];
  byAge: Record<string, number>;
  byNeed: Record<string, number>;
}

async function fetchStats(): Promise<StatsData> {
  const res = await fetch("/api/stats");
  if (!res.ok) throw new Error("Erreur lors du chargement des statistiques.");
  return res.json();
}

function toCsv(data: StatsData): string {
  const lines: string[] = ["Catégorie;Clé;Valeur"];
  data.topCities.forEach((c) => lines.push(`Commune la plus recherchée;${c.city};${c.count}`));
  data.topStructures.forEach((s) => lines.push(`Structure la plus consultée;${s.name};${s.count}`));
  Object.entries(data.byAge).forEach(([age, count]) => lines.push(`Recherche par âge;${age};${count}`));
  Object.entries(data.byNeed).forEach(([need, count]) => lines.push(`Recherche par besoin;${need};${count}`));
  return lines.join("\n");
}

function downloadCsv(csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `psy-orient-statistiques-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function StatsView() {
  const { data, isLoading } = useQuery({ queryKey: ["stats"], queryFn: fetchStats });

  if (isLoading || !data) {
    return <p className="text-muted-foreground">Chargement des statistiques…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="outline" onClick={() => downloadCsv(toCsv(data))}>
          <Download className="h-4 w-4" /> Exporter en CSV
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Communes les plus recherchées</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.topCities.map((c) => (
              <div key={c.city} className="flex justify-between text-sm">
                <span>{c.city}</span>
                <span className="font-semibold">{c.count}</span>
              </div>
            ))}
            {data.topCities.length === 0 && <p className="text-sm text-muted-foreground">Aucune donnée pour le moment.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Structures les plus consultées</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.topStructures.map((s) => (
              <div key={s.id} className="flex justify-between text-sm">
                <span>{s.name}</span>
                <span className="font-semibold">{s.count}</span>
              </div>
            ))}
            {data.topStructures.length === 0 && <p className="text-sm text-muted-foreground">Aucune donnée pour le moment.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recherches par tranche d'âge</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {Object.entries(data.byAge).map(([age, count]) => (
              <div key={age} className="flex justify-between text-sm">
                <span>{age} ans</span>
                <span className="font-semibold">{count}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recherches par besoin</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {Object.entries(data.byNeed).map(([need, count]) => (
              <div key={need} className="flex justify-between text-sm">
                <span>{need}</span>
                <span className="font-semibold">{count}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
