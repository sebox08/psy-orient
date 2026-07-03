import Link from "next/link";
import { MapPin, Phone, Clock, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistance } from "@/lib/utils/geo";
import type { Structure } from "@/types/database";

const TYPE_LABELS: Record<string, string> = {
  CMP: "CMP",
  CATTP: "CATTP",
  CMPP: "CMPP",
  Hopital: "Hôpital",
  Hopital_jour: "Hôpital de jour",
  Clinique: "Clinique",
  Maison_des_adolescents: "Maison des adolescents",
  Urgences_psychiatriques: "Urgences psychiatriques",
  Centre_addictologie: "Centre d'addictologie",
  CAMSP: "CAMSP",
  ESAT: "ESAT",
  SAVS: "SAVS",
  Reseau_ville: "Réseau de ville",
  Autre: "Structure",
};

export function StructureCard({ structure }: { structure: Structure }) {
  const isEmergency = structure.is_emergency_structure;

  return (
    <Card className={isEmergency ? "border-urgence-300" : undefined}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <Badge variant={isEmergency ? "urgence" : "default"}>{TYPE_LABELS[structure.type] ?? structure.type}</Badge>
              {structure.pmr_accessible && (
                <Badge variant="outline">
                  <ShieldCheck className="mr-1 h-3 w-3" /> PMR
                </Badge>
              )}
            </div>
            <h3 className="font-display text-lg font-semibold leading-tight text-foreground">
              {structure.name}
            </h3>
          </div>
        </div>

        <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0" />
            {structure.address}, {structure.postal_code} {structure.city}
            {structure.distance_km !== undefined && (
              <span className="font-medium text-primary-600">· {formatDistance(structure.distance_km)}</span>
            )}
          </p>
          {structure.phone && (
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0" />
              <a href={`tel:${structure.phone}`} className="hover:text-primary-600">
                {structure.phone}
              </a>
            </p>
          )}
          {structure.public_description && (
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0" />
              {structure.public_description}
            </p>
          )}
        </div>

        {structure.short_description && (
          <p className="mt-3 line-clamp-2 text-sm text-foreground/80">{structure.short_description}</p>
        )}

        <div className="mt-4 flex gap-2">
          <Button asChild size="sm" className="flex-1">
            <Link href={`/structure/${structure.id}`}>Voir la fiche</Link>
          </Button>
          {structure.phone && (
            <Button asChild size="sm" variant="outline">
              <a href={`tel:${structure.phone}`}>Appeler</a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
