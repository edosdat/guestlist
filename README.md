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
4. **Authentication** : voir la section [Admin](#admin-admin) plus bas (URL de retour et modèle d'email).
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

## Variables d'environnement

| Nom | Obligatoire | Où la trouver | Sert à |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | oui | Supabase → Project Settings → API → *Project URL* | lire et écrire les données, envoyer les fichiers |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | oui | Supabase → Project Settings → API → clé *anon public* | même usage ; clé publique, protégée par les règles RLS |
| `NEXT_PUBLIC_SITE_URL` | oui en production | l'adresse du site, sans `/` final (`https://guestlist-delta.vercel.app`) | liens de partage (Open Graph), plan du site, robots.txt |
| `RESEND_API_KEY` | non | Resend → *API Keys* | email à chaque demande de booking et candidature ; sans clé, rien n'est envoyé (les demandes restent dans l'admin) |
| `NOTIFY_EMAIL` | non | adresse(s) qui reçoivent les notifications, séparées par des virgules | par défaut `edosdat@gmail.com` |
| `RESEND_FROM` | non | expéditeur, ex. `The Guest List <contact@mondomaine.fr>` | par défaut `onboarding@resend.dev`, qui ne peut écrire qu'à l'adresse du compte Resend tant qu'aucun domaine n'est vérifié |

- En local : copier `.env.example` en `.env.local`.
- Sur Vercel : *Settings → Environment Variables*, pour **Production** et **Preview**.
- Ces variables sont lues **au build** : après une modification, redéployer.
- Sans Supabase joignable, le site public reste en ligne avec les contenus de démonstration (`src/content/`), mais les formulaires et l'admin ne fonctionnent pas.

---

## Admin (`/admin`)

Connexion sans mot de passe : on saisit son email, on reçoit un lien et un code à 6 chiffres. Seuls les emails de la table `admins` entrent.

### Réglages Supabase (une fois)
1. **Authentication → URL Configuration**
   - *Site URL* : `https://guestlist-delta.vercel.app`
   - *Redirect URLs* : ajouter `https://guestlist-delta.vercel.app/**`, `https://guestlist-*-culture-connect.vercel.app/**` (prévisualisations) et `http://localhost:3000/**`
2. **Authentication → Emails → Magic Link** : remplacer le modèle par celui de [`supabase/templates/magic-link.html`](./supabase/templates/magic-link.html) (sujet conseillé : « Connexion à l'admin The Guest List »). Il ajoute le code à 6 chiffres et un lien qui marche depuis n'importe quelle appli mail. Sans ce changement, le lien par défaut ne fonctionne que s'il est ouvert dans le navigateur qui l'a demandé.
3. **Ajouter un admin** : Table Editor → `admins` → ajouter une ligne avec son email.

> L'envoi d'emails par défaut de Supabase est limité (quelques emails par heure, réservé aux membres de l'organisation Supabase). Pour d'autres admins, brancher un SMTP (Resend) dans *Authentication → SMTP Settings*.

### Ce qu'on y gère
- **Morceaux** : infos, lien YouTube (identifiant extrait automatiquement), structure (bouton « Marquer ici » pendant la lecture), partitions PDF par glisser-déposer
- **Dates** : agenda, « on cherche des invités », « date solidaire », visibilité
- **Candidatures** et **Booking** : statut nouveau / traité, réponse par email
- **Contenus** : textes, vidéo d'accueil, photos, membres

Chaque enregistrement met à jour le site public immédiatement.

## Arborescence
```
BRIEF.md                    cahier des charges (source de vérité)
CLAUDE.md                   consignes pour Claude Code
supabase/migrations/        schéma, sécurité RLS, buckets de stockage
supabase/seed.sql           données de démonstration
supabase/templates/         modèle d'email de connexion
src/app/(site)/             site public (accueil, groupe, agenda, booking, vidéos, espace musiciens)
src/app/admin/              admin (connexion, morceaux, dates, candidatures, booking, contenus)
src/components/             composants (ui, layout, songs, gigs, forms, admin, fun)
src/content/                textes par défaut et données de démo hors ligne
src/lib/                    données (data.ts), Supabase, dates, utilitaires
public/media/               médias par défaut (voir public/media/README.md)
public/demo/partitions/     partitions factices de démonstration
scripts/                    génération des partitions factices
```

## Médias
Le plus simple : **Admin → Contenus** (vidéo d'accueil, image de la vidéo, photo du groupe, photos de concert, photos des membres). Les fichiers vont dans Supabase Storage et s'affichent tout de suite.

Sinon, déposer des fichiers dans `public/media/` avec les noms listés dans [`public/media/README.md`](./public/media/README.md) (pris en compte au prochain déploiement). Les médias de l'admin passent avant ceux de `public/media/`.

## Notifications email
Chaque demande de booking et chaque candidature envoie un email (via [Resend](https://resend.com)) avec toutes les infos et un bouton vers l'admin. Répondre à l'email écrit directement à la personne.

1. Créer un compte Resend **avec l'adresse qui doit recevoir les notifications**.
2. *API Keys → Create API Key*, puis ajouter `RESEND_API_KEY` dans Vercel (Production et Preview) et redéployer.
3. Pour notifier d'autres adresses : vérifier un domaine dans Resend, puis renseigner `RESEND_FROM` et `NOTIFY_EMAIL`.

## Qualité
- Lighthouse mobile (mesuré en local, octobre 2026) : performance 91 à 96, accessibilité 100, bonnes pratiques 96 à 100, SEO 100 sur toutes les pages publiques.
- Navigation au clavier (lien d'évitement, menu mobile, Échap), `prefers-reduced-motion` respecté.
- Image de partage, plan du site (`/sitemap.xml`) et `robots.txt` générés ; l'admin n'est pas indexé.

## Plus tard
- Nom de domaine (puis mettre à jour `NEXT_PUBLIC_SITE_URL` et les URL de retour Supabase)
