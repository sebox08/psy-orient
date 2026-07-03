import Link from "next/link";
import { Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-muted/40">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-col items-start gap-3 rounded-3xl bg-urgence-50 p-5 dark:bg-urgence-900/20 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Phone className="h-5 w-5 text-urgence-600" />
            <p className="text-sm font-medium text-urgence-700 dark:text-urgence-100">
              En cas d'urgence vitale ou de danger immédiat, appelez le 15 (SAMU) ou le 3114 (numéro national de
              prévention du suicide).
            </p>
          </div>
        </div>

        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <p className="font-display font-semibold text-foreground">Psy Orient</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Trouvez rapidement la structure de santé mentale adaptée à votre besoin.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Navigation</p>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              <li><Link href="/questionnaire" className="hover:text-primary-600">Orientation</Link></li>
              <li><Link href="/recherche" className="hover:text-primary-600">Recherche</Link></li>
              <li><Link href="/carte" className="hover:text-primary-600">Carte</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Professionnels</p>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              <li><Link href="/pro" className="hover:text-primary-600">Espace professionnel</Link></li>
              <li><Link href="/auth/login" className="hover:text-primary-600">Administration</Link></li>
            </ul>
          </div>
        </div>

        <p className="mt-8 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Psy Orient. Les informations fournies ne remplacent pas un avis médical.
        </p>
      </div>
    </footer>
  );
}
