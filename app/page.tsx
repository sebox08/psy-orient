import type { Metadata } from "next";
import { HomeHero } from "@/components/layout/home-hero";

export const metadata: Metadata = {
  title: "Accueil",
  description: "Trouvez rapidement la structure de santé mentale adaptée à votre besoin, près de chez vous.",
};

export default function HomePage() {
  return <HomeHero />;
}
