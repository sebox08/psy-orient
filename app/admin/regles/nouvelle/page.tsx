import { OrientationRuleForm } from "@/components/admin/orientation-rule-form";

export const metadata = { title: "Nouvelle règle", robots: { index: false } };

export default function NouvelleReglePage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">Nouvelle règle d'orientation</h1>
      <OrientationRuleForm />
    </div>
  );
}
