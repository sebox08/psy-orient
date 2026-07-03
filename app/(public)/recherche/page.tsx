import type { Metadata } from "next";
import { RechercheView } from "@/components/structures/recherche-view";

export const metadata: Metadata = {
  title: "Recherche",
  description: "Recherchez une structure de santé mentale par nom, commune, besoin ou âge.",
};

export default function RecherchePage() {
  return <RechercheView />;
}
