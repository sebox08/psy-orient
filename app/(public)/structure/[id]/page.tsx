import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Phone, Mail, Globe, MapPin, Clock, ShieldCheck, ParkingCircle, Bus, FileText, Navigation } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StructuresMapClient } from "@/components/carte/map-loader";
import { googleMapsDirectionsUrl } from "@/lib/utils/geo";

export const revalidate = 3600; // ISR : régénération toutes les heures

const DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

async function getStructure(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("structures")
    .select("*, structure_services(services(*)), opening_hours(*), documents(*), photos(*)")
    .eq("id", id)
    .eq("is_published", true)
    .single();
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const structure = await getStructure(id);
  if (!structure) return { title: "Structure introuvable" };
  return {
    title: structure.name,
    description: structure.short_description ?? structure.description ?? undefined,
    openGraph: { images: structure.photo_url ? [{ url: structure.photo_url }] : undefined },
  };
}

export default async function StructurePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const structure = await getStructure(id);

  if (!structure) notFound();

  const services = (structure.structure_services ?? []).map((rel: any) => rel.services).filter(Boolean);
  const hours = (structure.opening_hours ?? []).sort((a: any, b: any) => a.day_of_week - b.day_of_week);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {structure.photo_url ? (
        <div className="relative mb-6 h-64 w-full overflow-hidden rounded-3xl sm:h-80">
          <Image src={structure.photo_url} alt={structure.name} fill className="object-cover" priority />
        </div>
      ) : (
        <div className="mb-6 flex h-48 w-full items-center justify-center rounded-3xl bg-gradient-to-br from-primary-100 to-secondary-50 dark:from-primary-900/30 dark:to-secondary-900/20">
          <span className="font-display text-2xl font-bold text-primary-600">{structure.name}</span>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge variant={structure.is_emergency_structure ? "urgence" : "default"}>{structure.type}</Badge>
        {structure.pmr_accessible && (
          <Badge variant="outline">
            <ShieldCheck className="mr-1 h-3 w-3" /> Accessible PMR
          </Badge>
        )}
        {structure.parking && (
          <Badge variant="outline">
            <ParkingCircle className="mr-1 h-3 w-3" /> Parking
          </Badge>
        )}
      </div>

      <h1 className="text-3xl font-bold text-foreground">{structure.name}</h1>

      {structure.description && <p className="mt-4 text-foreground/80">{structure.description}</p>}

      {services.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-2 text-lg font-semibold">Services proposés</h2>
          <div className="flex flex-wrap gap-2">
            {services.map((s: any) => (
              <Badge key={s.id} variant="secondary">
                {s.name}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="space-y-3 rounded-3xl border border-border bg-card p-5">
          <h2 className="font-semibold">Contact</h2>
          <p className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 shrink-0 text-primary-500" />
            {structure.address}, {structure.postal_code} {structure.city}
          </p>
          {structure.phone && (
            <p className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 shrink-0 text-primary-500" />
              <a href={`tel:${structure.phone}`} className="hover:text-primary-600">{structure.phone}</a>
            </p>
          )}
          {structure.email && (
            <p className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 shrink-0 text-primary-500" />
              <a href={`mailto:${structure.email}`} className="hover:text-primary-600">{structure.email}</a>
            </p>
          )}
          {structure.website && (
            <p className="flex items-center gap-2 text-sm">
              <Globe className="h-4 w-4 shrink-0 text-primary-500" />
              <a href={structure.website} target="_blank" rel="noopener noreferrer" className="hover:text-primary-600">
                Site internet
              </a>
            </p>
          )}
          {structure.public_transport && (
            <p className="flex items-center gap-2 text-sm">
              <Bus className="h-4 w-4 shrink-0 text-primary-500" />
              {structure.public_transport}
            </p>
          )}
        </div>

        {hours.length > 0 && (
          <div className="space-y-2 rounded-3xl border border-border bg-card p-5">
            <h2 className="mb-1 flex items-center gap-2 font-semibold">
              <Clock className="h-4 w-4 text-primary-500" /> Horaires
            </h2>
            {hours.map((h: any) => (
              <div key={h.id} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{DAYS[h.day_of_week]}</span>
                <span>{h.is_closed ? "Fermé" : `${h.opens_at?.slice(0, 5)} – ${h.closes_at?.slice(0, 5)}`}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {structure.phone && (
          <Button asChild>
            <a href={`tel:${structure.phone}`}>
              <Phone className="h-4 w-4" /> Appeler
            </a>
          </Button>
        )}
        {structure.email && (
          <Button asChild variant="outline">
            <a href={`mailto:${structure.email}`}>
              <Mail className="h-4 w-4" /> Envoyer un mail
            </a>
          </Button>
        )}
        <Button asChild variant="outline">
          <a
            href={googleMapsDirectionsUrl(structure.latitude, structure.longitude, structure.name)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Navigation className="h-4 w-4" /> Calculer l'itinéraire
          </a>
        </Button>
        {structure.appointment_url && (
          <Button asChild variant="secondary">
            <a href={structure.appointment_url} target="_blank" rel="noopener noreferrer">
              Prendre rendez-vous
            </a>
          </Button>
        )}
      </div>

      {structure.documents?.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-2 text-lg font-semibold">Documents</h2>
          <ul className="space-y-2">
            {structure.documents.map((doc: any) => (
              <li key={doc.id}>
                <a
                  href={doc.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-primary-600 hover:underline"
                >
                  <FileText className="h-4 w-4" /> {doc.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-8">
        <StructuresMapClient
          structures={[structure as any]}
          center={{ lat: structure.latitude, lng: structure.longitude }}
          height="320px"
        />
      </div>
    </div>
  );
}
