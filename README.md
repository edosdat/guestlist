# The Guest List — site web

Site du groupe funk **The Guest List** (Toulouse) : vitrine pour les salles et espace musiciens (répertoire, vidéos, partitions, dates ouvertes).
Le cahier des charges complet est dans [`BRIEF.md`](./BRIEF.md).

**Stack :** Next.js 16 · TypeScript · Tailwind 4 · Motion · Lenis · Supabase · Vercel

---

## Mise en route (faisable depuis un téléphone)

### 1. Supabase — base de données
1. Crée un compte sur [supabase.com](https://supabase.com) → **New project** → nom `guestlist`, région **Europe (Paris ou Frankfurt)**. Note le mot de passe.
2. Dans le projet : **SQL Editor** → colle le contenu de [`supabase/migrations/0001_init.sql`](./supabase/migrations/0001_init.sql) → **Run**, puis pareil avec [`0002_securite_rls.sql`](./supabase/migrations/0002_securite_rls.sql).
3. Toujours dans SQL Editor : colle [`supabase/seed.sql`](./supabase/seed.sql) → **Run** (données de démo + ton email en admin). Les partitions factices sont servies depuis `public/demo/partitions/` (régénérables avec `python3 scripts/generer-partitions-demo.py`).
4. **Authentication → URL Configuration** : mets l'URL Vercel du site dans *Site URL* (après l'étape 2), et ajoute `https://*.vercel.app/**` dans *Redirect URLs*.
5. **Project Settings → API** : récupère *Project URL* et la clé *anon public*.

> Si le connecteur Supabase est activé dans Claude, Claude peut faire les étapes 1 à 3 à ta place.

### 2. Vercel — mise en ligne
1. [vercel.com](https://vercel.com) → **Add New → Project** → importe `edosdat/guestlist`.
2. Avant **Deploy**, ouvre *Environment Variables* et ajoute :
   | Nom | Valeur |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL de Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | clé anon public |
   | `NEXT_PUBLIC_SITE_URL` | l'URL du site (`https://guestlist-delta.vercel.app`) |
3. **Deploy.** Ensuite, chaque push sur `main` redéploie automatiquement, et chaque branche obtient une URL de prévisualisation.

### 3. Développement
Le code est écrit par Claude Code étape par étape (voir `BRIEF.md` §8 et `CLAUDE.md`).
En local : `cp .env.example .env.local`, remplis les valeurs, puis `npm install && npm run dev`.

---

## Arborescence
```
BRIEF.md                    cahier des charges (source de vérité)
CLAUDE.md                   consignes pour Claude Code
supabase/migrations/        schéma, sécurité RLS, buckets de stockage
supabase/seed.sql           données de démonstration
src/app/                    pages (App Router)
src/lib/supabase/           clients Supabase navigateur / serveur
public/media/               hero.mp4, logo.svg, photo-*.jpg (à déposer)
```

## Médias
Dépose les vrais fichiers dans `public/media/` avec ces noms : `hero.mp4` (vidéo de présentation, < 8 Mo idéalement), `hero-poster.jpg`, `logo.svg`, `photo-1.jpg`, `photo-2.jpg`… Les partitions et photos gérées depuis l'admin vont dans Supabase Storage.
