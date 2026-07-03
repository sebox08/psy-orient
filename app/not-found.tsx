import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <Compass className="mb-4 h-12 w-12 text-primary-400" />
      <h1 className="text-2xl font-bold text-foreground">Page introuvable</h1>
      <p className="mt-2 text-muted-foreground">
        La page que vous cherchez n'existe pas ou a été déplacée.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Retour à l'accueil</Link>
      </Button>
    </div>
  );
}
