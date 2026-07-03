# Psy Orient

Plateforme d'orientation vers les structures de santé mentale, sous forme de PWA responsive (Next.js 15 + Supabase).

## Sommaire

- [Aperçu](#aperçu)
- [Stack technique](#stack-technique)
- [Architecture du projet](#architecture-du-projet)
- [Installation](#installation)
- [Base de données Supabase](#base-de-données-supabase)
- [Le moteur de règles d'orientation](#le-moteur-de-règles-dorientation)
- [Tests](#tests)
- [Déploiement](#déploiement)
- [Variables d'environnement](#variables-denvironnement)

## Aperçu

Psy Orient aide les usagers et les professionnels à identifier rapidement la structure de psychiatrie ou de
santé mentale la plus adaptée à leur situation (âge, besoin, degré d'urgence, préférence de proximité ou de
spécialisation), en s'appuyant sur :

- un **questionnaire intelligent** en 4 étapes ;
- un **moteur de règles d'orientation piloté par la donnée** (aucune règle codée en dur) ;
- une **carte interactive** (Leaflet / OpenStreetMap) avec calcul de distance et itinéraire ;
- une **fiche détaillée** par structure (horaires, documents, accessibilité, prise de rendez-vous) ;
- un **espace d'administration** sécurisé (CRUD structures, règles, territoires, statistiques) ;
- un mode **PWA installable**, avec mise en cache hors-ligne des fiches déjà consultées.

## Stack technique

| Domaine | Technologies |
|---|---|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, TailwindCSS, Framer Motion |
| Formulaires | React Hook Form + Zod |
| Données | TanStack Query (React Query) |
| Backend | Supabase (PostgreSQL, Auth, Storage, Row Level Security) |
| Cartographie | Leaflet + OpenStreetMap |
| Géolocalisation | API `navigator.geolocation` |
| PWA | `next-pwa` (Workbox) |
| Tests | Vitest + Testing Library |
| Déploiement | Vercel |

## Architecture du projet

```
psy-orient/
├── app/
│   ├── (public)/
│   │   ├── questionnaire/        # Questionnaire intelligent (4 étapes)
│   │   ├── recherche/            # Recherche multi-critères
│   │   ├── carte/                # Carte interactive
│   │   └── structure/
│   │       ├── [id]/             # Fiche détaillée d'une structure (ISR)
│   │       └── resultats/        # Résultats du moteur d'orientation
│   ├── (pro)/pro/                # Espace professionnel
│   ├── admin/                    # Espace d'administration (protégé)
│   │   ├── structures/           # CRUD structures
│   │   ├── regles/                # CRUD règles d'orientation
│   │   ├── territoires/           # CRUD territoires
│   │   ├── utilisateurs/          # Liste des utilisateurs
│   │   └── stats/                # Statistiques + export CSV
│   ├── api/
│   │   ├── orientation/          # Moteur de règles (GET)
│   │   ├── structures/           # Recherche + détail structure
│   │   └── stats/                # Statistiques agrégées
│   ├── auth/login/               # Connexion admin
│   ├── layout.tsx                # Layout racine (SEO, providers)
│   ├── sitemap.ts / robots.ts    # SEO
│   └── globals.css
├── components/
│   ├── ui/                       # Composants de base (Button, Card, Input...)
│   ├── layout/                   # Header, Footer, Hero
│   ├── questionnaire/            # Étapes du questionnaire + résultats
│   ├── structures/                # Carte structure, recherche
│   ├── carte/                     # Carte Leaflet
│   ├── admin/                     # Formulaires et tables d'administration
│   └── providers/                 # React Query, Thème, Profil
├── lib/
│   ├── supabase/                 # Clients Supabase (browser / server / admin)
│   ├── hooks/                     # Hooks personnalisés
│   ├── utils/                     # Fonctions utilitaires (géo, cn)
│   ├── validations/                # Schémas Zod
│   └── orientation-engine.ts      # Cœur du moteur de règles
├── supabase/
│   ├── migrations/                # Schéma SQL, RLS, données de référence
│   └── seed/                      # Script de seed additionnel
├── types/database.ts              # Types TypeScript du domaine
├── __tests__/                     # Tests unitaires (Vitest)
└── public/                        # Manifest PWA, icônes
```

## Installation

Prérequis : Node.js 20+, un projet Supabase (gratuit sur [supabase.com](https://supabase.com)).

```bash
# 1. Installer les dépendances
npm install

# 2. Configurer les variables d'environnement
cp .env.example .env.local
# Renseignez NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY

# 3. Appliquer les migrations (voir section suivante)

# 4. Lancer le serveur de développement
npm run dev
```

L'application est accessible sur [http://localhost:3000](http://localhost:3000).

## Base de données Supabase

### Option A — via l'interface Supabase (recommandé pour démarrer)

1. Créez un projet sur [supabase.com](https://supabase.com).
2. Activez l'extension **PostGIS** : *Database → Extensions → postgis*.
3. Ouvrez le **SQL Editor** et exécutez, dans l'ordre, le contenu de chaque fichier de
   `supabase/migrations/` (00001 à 00005).
4. Créez un premier compte admin :
   - *Authentication → Users → Add user* (email + mot de passe).
   - Dans le SQL Editor :
     ```sql
     insert into users (id, role_id, email, full_name)
     values (
       '<uuid de l''utilisateur créé>',
       (select id from roles where name = 'admin'),
       'admin@psy-orient.fr',
       'Administrateur'
     );
     ```

### Option B — via la Supabase CLI

```bash
# La Supabase CLI s'installe globalement (pas comme dépendance du projet)
npm install -g supabase
supabase login
supabase link --project-ref <votre-project-ref>
supabase db push
```

### Tables principales

`users`, `roles`, `territories`, `structures`, `services`, `structure_services`,
`orientation_rules`, `documents`, `photos`, `opening_hours`, `logs`, `categories`.

Toutes les relations, contraintes et policies RLS sont définies dans les migrations.

## Le moteur de règles d'orientation

**Principe central du projet : aucune règle métier n'est codée en dur.**

Les règles vivent dans la table `orientation_rules` et sont modifiables depuis
`/admin/regles` sans toucher au code. Chaque règle définit :

- des conditions optionnelles (âge min/max, besoins, urgence, préférence) — une condition
  laissée vide signifie "peu importe" ;
- une priorité (les règles sont évaluées de la plus haute à la plus basse) ;
- un résultat : types de structures recommandés, message affiché, et un indicateur
  `is_emergency_result` qui déclenche l'affichage prioritaire du SAMU / des urgences.

La logique d'évaluation est isolée dans `lib/orientation-engine.ts`, testée unitairement
dans `__tests__/orientation-engine.test.ts`, et appelée par `app/api/orientation/route.ts`.

## Tests

```bash
npm run test        # exécution unique
npm run test:watch  # mode watch
```

Les tests couvrent le moteur d'orientation (priorités, filtres par âge/besoin/urgence,
tri par proximité/spécialisation).

## Déploiement

Voir [DEPLOYMENT.md](./DEPLOYMENT.md) pour le guide complet de déploiement sur Vercel.

## Variables d'environnement

Voir [.env.example](./.env.example) pour la liste complète et leur description.

## Accessibilité

L'application vise la conformité **WCAG AA** : contrastes élevés, navigation clavier
complète (focus visible), structure sémantique (`radiogroup`/`radio` pour le
questionnaire), respect de `prefers-reduced-motion`.

## Licence

Projet fourni tel quel, à adapter selon le contexte de déploiement (établissement de
santé, collectivité, association).
