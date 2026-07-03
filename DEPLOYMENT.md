# Guide de déploiement — Vercel

Ce guide décrit le déploiement de Psy Orient sur Vercel, avec Supabase comme backend.

## 1. Préparer Supabase (production)

1. Créez un nouveau projet Supabase (région Europe recommandée pour la RGPD, ex. `eu-west-3`).
2. Activez l'extension **PostGIS** : *Database → Extensions → postgis*.
3. Appliquez les migrations SQL de `supabase/migrations/` dans l'ordre (00001 à 00005),
   via le SQL Editor ou `supabase db push` (voir README.md).
4. Récupérez dans *Project Settings → API* :
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ à garder strictement secrète)
5. Dans *Authentication → URL Configuration*, ajoutez l'URL de production Vercel comme
   *Site URL* et *Redirect URL* (ex. `https://psy-orient.vercel.app`).
6. Créez le ou les comptes administrateurs (voir README.md, section Base de données).

## 2. Déployer sur Vercel

### Via l'interface Vercel

1. Poussez le projet sur un dépôt GitHub/GitLab/Bitbucket.
2. Sur [vercel.com](https://vercel.com), cliquez sur **Add New → Project** et importez le dépôt.
3. Vercel détecte automatiquement Next.js. Laissez les réglages de build par défaut :
   - Build command : `next build`
   - Output directory : `.next`
4. Renseignez les **Environment Variables** (voir section suivante).
5. Cliquez sur **Deploy**.

### Via la Vercel CLI

```bash
npm install -g vercel
vercel login
vercel link
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add NEXT_PUBLIC_APP_URL
vercel --prod
```

## 3. Variables d'environnement à configurer sur Vercel

| Variable | Environnement | Exemple |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Production, Preview, Development | `https://xxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production, Preview, Development | `eyJhbGciOi...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Production, Preview (jamais exposée côté client) | `eyJhbGciOi...` |
| `NEXT_PUBLIC_APP_URL` | Production | `https://psy-orient.vercel.app` |

## 4. Nom de domaine personnalisé (optionnel)

Dans *Project Settings → Domains*, ajoutez votre domaine (ex. `psy-orient.fr`) et suivez
les instructions DNS fournies par Vercel (enregistrement `A` ou `CNAME`).

Pensez à mettre à jour :
- `NEXT_PUBLIC_APP_URL` sur Vercel,
- l'URL de redirection dans Supabase Auth.

## 5. Vérifications post-déploiement

- [ ] La page d'accueil se charge et la géolocalisation fonctionne (HTTPS requis).
- [ ] Le questionnaire aboutit à des résultats cohérents.
- [ ] La carte Leaflet s'affiche correctement.
- [ ] La connexion admin fonctionne (`/auth/login` → `/admin`).
- [ ] Le manifest PWA est accessible sur `/manifest.json` et l'application est installable.
- [ ] `sitemap.xml` et `robots.txt` sont générés.
- [ ] Les Row Level Security policies empêchent bien l'écriture par des utilisateurs non admin
      (testez avec un compte non authentifié via l'API REST Supabase).

## 6. Mises à jour ultérieures

Chaque push sur la branche principale déclenche un nouveau déploiement de production ;
chaque pull request génère un déploiement de prévisualisation isolé (Preview Deployment)
avec sa propre URL, utile pour valider les nouvelles règles d'orientation avant mise en
production.
