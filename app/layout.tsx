import type { Metadata, Viewport } from "next";
import { Sora, Inter } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/components/providers/query-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ProfileProvider } from "@/components/providers/profile-provider";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
  weight: ["400", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "Psy Orient — Trouvez la structure de santé mentale adaptée",
    template: "%s | Psy Orient",
  },
  description:
    "Psy Orient oriente rapidement les usagers et les professionnels vers la structure de psychiatrie ou de santé mentale la plus adaptée, près de chez eux.",
  keywords: [
    "santé mentale",
    "psychiatrie",
    "CMP",
    "psychologue",
    "orientation santé mentale",
    "structure psychiatrique",
    "aide psychologique",
  ],
  authors: [{ name: "Psy Orient" }],
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: APP_URL,
    siteName: "Psy Orient",
    title: "Psy Orient — Trouvez la structure de santé mentale adaptée",
    description:
      "Orientez-vous rapidement vers la structure de psychiatrie ou de santé mentale la plus adaptée à votre besoin, près de chez vous.",
    images: [{ url: "/icons/og-image.png", width: 1200, height: 630, alt: "Psy Orient" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Psy Orient",
    description: "Trouvez rapidement la structure de santé mentale adaptée à votre besoin.",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1E88E5" },
    { media: "(prefers-color-scheme: dark)", color: "#0C375C" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={`${sora.variable} ${inter.variable} font-body`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Psy Orient",
              applicationCategory: "HealthApplication",
              description:
                "Plateforme d'orientation vers les structures de santé mentale adaptées.",
              url: APP_URL,
              inLanguage: "fr-FR",
            }),
          }}
        />
        <ThemeProvider>
          <QueryProvider>
            <ProfileProvider>
              <div className="flex min-h-screen flex-col">
                <Header />
                <main className="flex-1">{children}</main>
                <Footer />
              </div>
            </ProfileProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
