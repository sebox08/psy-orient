"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Stethoscope, FileText, Users2, Search } from "lucide-react";
import { useProfile } from "@/components/providers/profile-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export function ProLanding() {
  const { setMode } = useProfile();

  useEffect(() => {
    setMode("professionnel");
  }, [setMode]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="mb-10 flex items-center gap-3">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary-500 text-white">
          <Stethoscope className="h-7 w-7" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Espace professionnel</h1>
          <p className="text-sm text-muted-foreground">
            Vous disposez d'informations complémentaires : capacité d'accueil, modalités d'adressage, documents
            réservés aux professionnels.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <Search className="mb-2 h-6 w-6 text-primary-500" />
            <CardTitle>Rechercher une structure</CardTitle>
            <CardDescription>Avec les informations professionnelles étendues.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" className="w-full">
              <Link href="/recherche">Rechercher</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Users2 className="mb-2 h-6 w-6 text-primary-500" />
            <CardTitle>Orienter un patient</CardTitle>
            <CardDescription>Questionnaire rapide pour une orientation ciblée.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" className="w-full">
              <Link href="/questionnaire">Démarrer</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <FileText className="mb-2 h-6 w-6 text-primary-500" />
            <CardTitle>Documents ressources</CardTitle>
            <CardDescription>Protocoles, formulaires d'adressage par structure.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" variant="outline" className="w-full">
              <Link href="/carte">Voir la carte</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
