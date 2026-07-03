import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient as createSupabaseJsClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

// Client Supabase utilisé dans les Server Components, Route Handlers et Server Actions.
// Gère automatiquement le rafraîchissement des cookies de session.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: CookieOptions }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options as CookieOptions)
            );
          } catch {
            // Ignoré : appelé depuis un Server Component sans possibilité d'écrire les cookies.
            // Le rafraîchissement de session est alors géré par le middleware.
          }
        },
      },
    }
  );
}

// Client "admin" avec la clé service_role : réservé aux Route Handlers protégées
// (jamais exposé côté client). Utilisé par exemple pour les statistiques agrégées.
export function createAdminClient() {
  return createSupabaseJsClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
