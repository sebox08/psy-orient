// Les données de référence et d'exemple sont directement incluses dans les
// migrations SQL (supabase/migrations/00003 à 00005) : elles sont appliquées
// automatiquement par `supabase db push` ou `supabase migration up`.
//
// Ce script est un point d'extension pour générer des jeux de données plus
// volumineux (ex: import CSV d'un annuaire régional) sans toucher aux migrations.

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function main() {
  if (!supabaseUrl || !serviceKey) {
    console.log(
      "ℹ️  NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY non définis.\n" +
        "   Les données d'exemple sont déjà incluses dans les migrations SQL :\n" +
        "   exécutez `supabase db push` (ou appliquez-les depuis le SQL Editor Supabase).\n"
    );
    return;
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  const { count } = await supabase.from("structures").select("*", { count: "exact", head: true });
  console.log(`✅ Connexion Supabase OK — ${count ?? 0} structures actuellement en base.`);
  console.log("   Pour ajouter des données supplémentaires, complétez ce script.");
}

main().catch((err) => {
  console.error("Erreur du script seed :", err);
  process.exit(1);
});
