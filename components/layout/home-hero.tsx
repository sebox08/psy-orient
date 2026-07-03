"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Compass, Stethoscope, MapPin, ArrowRight, LocateFixed } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProfile } from "@/components/providers/profile-provider";
import { useGeolocation } from "@/lib/hooks/use-geolocation";

export function HomeHero() {
  const router = useRouter();
  const { setMode } = useProfile();
  const { status, requestLocation, errorMessage } = useGeolocation();
  const [showManualLocation, setShowManualLocation] = useState(false);
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");

  const startOrientation = (mode: "public" | "professionnel") => {
    setMode(mode);
    router.push("/questionnaire");
  };

  const handleLocate = () => {
    requestLocation();
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({ city, postalCode });
    router.push(`/questionnaire?${params.toString()}`);
  };

  return (
    <section className="relative overflow-hidden">
      {/* Signature visuelle : un "compas d'orientation" animé, au coeur de la promesse du produit */}
      <div className="pointer-events-none absolute inset-x-0 -top-24 flex justify-center opacity-60">
        <div className="h-[420px] w-[420px] rounded-full bg-gradient-to-br from-primary-100 via-secondary-50 to-transparent blur-3xl dark:from-primary-900/30 dark:via-secondary-900/10" />
      </div>

      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative mb-8 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-primary-500 to-secondary-500 shadow-soft-lg"
        >
          <Compass className="h-11 w-11 text-white" strokeWidth={1.75} />
          <span className="absolute inset-0 rounded-3xl border-2 border-primary-300 animate-pulse-ring" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
        >
          PSY ORIENT
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-4 max-w-xl text-lg text-muted-foreground"
        >
          Trouvez rapidement la structure de santé mentale adaptée.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
        >
          <Button size="lg" onClick={() => startOrientation("public")} className="group">
            Je cherche une structure
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
          <Button size="lg" variant="outline" onClick={() => startOrientation("professionnel")}>
            <Stethoscope className="h-4 w-4" />
            Je suis professionnel
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="mt-14 w-full max-w-md rounded-3xl border border-border bg-card p-6 text-left shadow-soft"
        >
          <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
            <MapPin className="h-4 w-4 text-primary-500" />
            Localisez-vous pour affiner les résultats
          </p>

          {!showManualLocation ? (
            <div className="flex flex-col gap-3">
              <Button
                variant="secondary"
                onClick={handleLocate}
                disabled={status === "loading"}
                className="w-full"
              >
                <LocateFixed className="h-4 w-4" />
                {status === "loading" ? "Localisation en cours…" : "Autoriser la géolocalisation"}
              </Button>
              {status === "success" && (
                <p className="text-center text-sm text-secondary-700 dark:text-secondary-300">
                  Position détectée. Vous pouvez continuer vers le questionnaire.
                </p>
              )}
              {errorMessage && <p className="text-center text-sm text-urgence-600">{errorMessage}</p>}
              {status === "success" && (
                <Button onClick={() => router.push("/questionnaire")} className="w-full">
                  Continuer
                </Button>
              )}
              <button
                type="button"
                onClick={() => setShowManualLocation(true)}
                className="text-center text-sm text-muted-foreground underline-offset-2 hover:text-primary-600 hover:underline"
              >
                Saisir ma ville manuellement
              </button>
            </div>
          ) : (
            <form onSubmit={handleManualSubmit} className="flex flex-col gap-3">
              <Input placeholder="Ville" value={city} onChange={(e) => setCity(e.target.value)} required />
              <Input
                placeholder="Code postal"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                pattern="\d{5}"
                maxLength={5}
                required
              />
              <Button type="submit" className="w-full">
                Continuer
              </Button>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}
