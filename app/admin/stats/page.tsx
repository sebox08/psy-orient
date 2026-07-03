import { StatsView } from "@/components/admin/stats-view";

export const metadata = { title: "Statistiques", robots: { index: false } };

export default function AdminStatsPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">Statistiques d'usage</h1>
      <StatsView />
    </div>
  );
}
