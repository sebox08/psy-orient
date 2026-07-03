import type { Metadata } from "next";
import { CarteView } from "@/components/carte/carte-view";

export const metadata: Metadata = {
  title: "Carte des structures",
  description: "Visualisez toutes les structures de santé mentale sur une carte interactive.",
};

export default function CartePage() {
  return <CarteView />;
}
