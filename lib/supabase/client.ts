import { createBrowserClient } from "@supabase/ssr";

// Client Supabase utilisé dans les Client Components ("use client").
// Ne jamais utiliser ce client pour des opérations nécessitant la clé service_role.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
