import { StructureForm } from "@/components/admin/structure-form";

export const metadata = { title: "Nouvelle structure", robots: { index: false } };

export default function NouvelleStructurePage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">Nouvelle structure</h1>
      <StructureForm />
    </div>
  );
}
