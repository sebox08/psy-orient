import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Connexion",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 sm:px-6">
      <h1 className="mb-1 text-2xl font-bold text-foreground">Espace administration</h1>
      <p className="mb-6 text-sm text-muted-foreground">Connectez-vous pour gérer les structures et les règles d'orientation.</p>
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
