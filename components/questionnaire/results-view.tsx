"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Phone, RotateCcw } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { StructureCard } from "@/components/structures/structure-card";
import { Button } from "@/components/ui/button";
import type { OrientationResult } from "@/types/database";

async function fetchOrientation(params: URLSearchParams): Promise<OrientationResult> {
  const res = await fetch(`/api/orientation?${params.toString()}`);
  if (!res.ok) throw new Error("Impossible de calculer l'orientation.");
  return res.json();
}

export function ResultsView() {
  const searchParams = useSearchParams();

  const apiParams = new URLSearchParams();
  const age = searchParams.get("age");
  const besoin = searchParams.get("besoin");
  const urgence = searchParams.get("urgence");
  const preference = searchParams.get("preference");
  if (age) apiParams.set("age", age);
  if (besoin) apiParams.set("besoin", besoin);
  if (urgence) apiParams.set("urgence", urgence);
  if (preference) apiParams.set("preference", preference);

  const { data, isLoading, error } = useQuery({
    queryKey: ["orientation", apiParams.toString()],
    queryFn: () => fetchOrientation(apiParams),
    enabled: Boolean(age && besoin),
  });

  if (!age || !besoin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-muted-foreground">Merci de compléter le questionnaire pour obtenir une recommandation.</p>
        <Button asChild className="mt-4">
          <Link href="/questionnaire">Démarrer le questionnaire</Link>
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return <div className="mx-auto max-w-2xl px-4 py-16 text-center text-muted-foreground">Analyse de votre situation…</div>;
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-urgence-600">
        Une erreur est survenue. Merci de réessayer.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {data.isEmergency && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 rounded-3xl bg-urgence-500 p-6 text-white shadow-soft-lg"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-7 w-7 shrink-0" />
            <h1 className="text-xl font-bold">Situation urgente détectée</h1>
          </div>
          <p className="mt-3 text-sm opacity-95">{data.message}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild variant="outline" className="border-white bg-white text-urgence-700 hover:bg-white/90">
              <a href="tel:15">
                <Phone className="h-4 w-4" /> Appeler le 15 (SAMU)
              </a>
            </Button>
            <Button asChild variant="outline" className="border-white bg-white text-urgence-700 hover:bg-white/90">
              <a href="tel:3114">
                <Phone className="h-4 w-4" /> Appeler le 3114
              </a>
            </Button>
          </div>
        </motion.div>
      )}

      {!data.isEmergency && (
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Votre orientation</h1>
          {data.message && <p className="mt-2 text-muted-foreground">{data.message}</p>}
        </div>
      )}

      {data.structures.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.structures.map((structure) => (
            <StructureCard key={structure.id} structure={structure} />
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground">
          Aucune structure ne correspond précisément à ce profil pour le moment. Contactez votre médecin traitant ou le
          CMP de votre secteur.
        </p>
      )}

      <div className="mt-10 text-center">
        <Button asChild variant="ghost">
          <Link href="/questionnaire">
            <RotateCcw className="h-4 w-4" />
            Recommencer le questionnaire
          </Link>
        </Button>
      </div>
    </div>
  );
}
