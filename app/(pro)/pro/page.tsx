import type { Metadata } from "next";
import { ProLanding } from "@/components/layout/pro-landing";

export const metadata: Metadata = {
  title: "Espace professionnel",
  description: "Accédez à des informations complémentaires sur les structures de santé mentale.",
};

export default function ProPage() {
  return <ProLanding />;
}
