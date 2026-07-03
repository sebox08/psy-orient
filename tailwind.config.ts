import type { Config } from "tailwindcss";

// Design system Psy Orient
// - Palette: blanc / bleu confiance (#1E88E5) / vert apaisement (#43A047) / rouge urgence (#E53935)
// - Typo: Sora (display, géométrique et douce) + Inter (texte, lisibilité maximale)
// - Coins très arrondis, ombres douces, mouvement discret

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        primary: {
          DEFAULT: "#1E88E5",
          50: "#EAF4FD",
          100: "#D2E8FB",
          200: "#A6D1F7",
          300: "#79B9F3",
          400: "#4DA2EF",
          500: "#1E88E5",
          600: "#186DB7",
          700: "#125289",
          800: "#0C375C",
          900: "#061B2E",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#43A047",
          50: "#EAF6EA",
          100: "#D3ECD4",
          200: "#A7D9A9",
          300: "#7CC77F",
          400: "#50B454",
          500: "#43A047",
          600: "#358039",
          700: "#28602B",
          800: "#1A401C",
          900: "#0D200E",
          foreground: "#FFFFFF",
        },
        urgence: {
          DEFAULT: "#E53935",
          50: "#FDECEC",
          100: "#FBD9D8",
          500: "#E53935",
          600: "#C62828",
          700: "#8E1F1B",
        },
      },
      borderRadius: {
        xl: "1.25rem",
        "2xl": "1.75rem",
        "3xl": "2.25rem",
      },
      fontFamily: {
        display: ["var(--font-sora)", "system-ui", "sans-serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 2px 20px -4px rgba(30, 136, 229, 0.12)",
        "soft-lg": "0 8px 40px -8px rgba(30, 136, 229, 0.18)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.8" },
          "80%, 100%": { transform: "scale(1.6)", opacity: "0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
        "pulse-ring": "pulse-ring 1.8s cubic-bezier(0.2, 0.6, 0.4, 1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
