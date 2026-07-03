import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${baseUrl}/questionnaire`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/recherche`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/carte`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/pro`, changeFrequency: "monthly", priority: 0.6 },
  ];

  try {
    const supabase = await createClient();
    const { data: structures } = await supabase
      .from("structures")
      .select("id, updated_at")
      .eq("is_published", true);

    const structureRoutes: MetadataRoute.Sitemap = (structures ?? []).map((s) => ({
      url: `${baseUrl}/structure/${s.id}`,
      lastModified: s.updated_at,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    return [...staticRoutes, ...structureRoutes];
  } catch {
    return staticRoutes;
  }
}
