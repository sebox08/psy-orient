"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="fr">
      <body>
        <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center">
          <AlertTriangle className="mb-4 h-12 w-12 text-urgence-500" />
          <h1 className="text-2xl font-bold">Une erreur est survenue</h1>
          <p className="mt-2 text-muted-foreground">
            Merci de réessayer. Si le problème persiste, contactez le support.
          </p>
          <Button className="mt-6" onClick={reset}>
            Réessayer
          </Button>
        </div>
      </body>
    </html>
  );
}
