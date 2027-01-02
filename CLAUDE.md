# CLAUDE.md — Les Sidemen (ex-The Guest List)

@AGENTS.md

## Nom du groupe
Le groupe s'appelle **Les Sidemen** (anciennement The Guest List) : nom affiché via `site.name` (`src/lib/site.ts`). Le dépôt, le projet Supabase et l'adresse Vercel gardent le nom technique `guestlist`.

## À lire en premier
**`BRIEF.md` est la source de vérité** : concept, direction artistique, pages, modèle de données, ordre de livraison. Ne t'en écarte pas sans le signaler.

## Règles de travail
- Avance **étape par étape** selon BRIEF.md §8. Montre le résultat à la fin de chaque étape et attends le feu vert.
- Utilise le skill **frontend-design** pour tout ce qui est visuel.
- Langue du site et des commits : **français**.
- Next.js 16 : vérifie les APIs dans `node_modules/next/dist/docs/` avant d'écrire du code (voir AGENTS.md).
- Mobile first, `prefers-reduced-motion` respecté, Lighthouse mobile > 90.
- Jamais de paroles de chansons existantes (Bolivard compris) : uniquement nos propres textes.

## Ce qui est déjà en place
- Next.js 16 (App Router, `src/`), TypeScript, Tailwind 4, ESLint
- Dépendances : `@supabase/supabase-js`, `@supabase/ssr`, `motion`, `lenis`
- Clients Supabase : `src/lib/supabase/client.ts` (navigateur) et `server.ts` (serveur)
- Schéma + RLS + buckets Storage : `supabase/migrations/0001_init.sql`
- Données de démo : `supabase/seed.sql`
- Variables d'environnement : `.env.example`
- Emplacement des médias : `public/media/` (hero.mp4, logo.svg, photo-*.jpg)

## Environnements
- Production : https://guestlist-delta.vercel.app (Vercel, équipe culture-connect, déploiement auto sur `main`)
- Supabase : projet `guestlist` (ref `jmcpbasrqmpuibyxswxj`, région Paris), schéma et données de démo déjà appliqués

## Où en est le projet
Étapes 1 à 7 livrées (BRIEF.md §8). Notifications email Resend en place (`src/lib/notify.ts`, envoyées avec `after()` depuis `src/app/(site)/actions.ts`). Suite possible : nom de domaine, vrais contenus via /admin.

## Mur des invités
- Table `guests` (`supabase/migrations/0003_invites.sql`, appliquée), lecture `getGuests()` (tag `guests`)
- Page `/invites` + rangée des 4 derniers sur l'accueil (`src/components/guests/Polaroid.tsx`), admin `/admin/invites`
- Textes éditables : clés `guests_intro` et `guests_home_title` de `site_content`

## Finitions (étape 7)
- Microcopy à la Bolivard : messages de formulaires, états vides, 404 (`src/components/fun/NotFoundContent.tsx`)
- Œuf de Pâques : taper « invité » sur le site, ou toquer 5 fois sur le grand nom du pied de page (`src/components/fun/EasterEgg.tsx`)
- SEO : `src/app/opengraph-image.png` (+ twitter), `icon.svg`, `apple-icon.png`, `sitemap.ts`, `robots.ts`
- Perf : Fraunces chargée avec le seul axe SOFT (opsz/WONK retirés, moitié moins lourd), italique réservée aux pages qui en ont besoin, vinyle sans Motion. Garder ce cap : pas d'italique ni de mono dans le layout commun.

## Admin (étape 6)
- Routes : `src/app/(site)/` (site public, son layout) et `src/app/admin/` (layout propre) ; connexion `/admin/connexion`, retour `/auth/callback`
- Auth : lien magique + code à 6 chiffres (Supabase OTP) ; `src/proxy.ts` rafraîchit la session ; `requireAdmin()` / `adminClient()` dans `src/lib/admin/auth.ts`
- Écritures : Server Actions `src/lib/admin/actions.ts` (vérifient l'admin, puis `updateTag` + `refresh`) ; fichiers envoyés depuis le navigateur vers les buckets `scores` / `media`
- Pages d'admin : contenu dans `<Suspense>` (cookies) ; `connection()` dans `requireAdmin`
- Médias admin : clés `hero_video`, `hero_poster`, `photo_groupe`, `photos_live` de `site_content` (prioritaires sur `public/media`)
- Tester l'admin hors ligne : faux Supabase local (voir l'historique de session) ; le sandbox n'atteint pas Supabase

## Dates et formulaires (étape 5)
- `/agenda`, `/musiciens/dates` (dates ouvertes + candidature), `/booking`, `/videos`
- Formulaires : Server Actions dans `src/app/actions.ts` (validation `src/lib/forms.ts`, champ piège anti-robots), insertion avec la clé anon (RLS)
- Vidéos de concert : clé `videos` de `site_content`, une ligne par vidéo « lien YouTube | titre | légende »
- Dates à l'heure de Paris : `src/lib/dates.ts`

## Espace musiciens (étape 4)
- `/musiciens` (comment ça marche), `/musiciens/repertoire` (pochettes + filtres), `/musiciens/repertoire/[slug]`
- Lecteur : `src/components/songs/SongPlayer.tsx` (API IFrame YouTube chargée au clic, sections synchronisées)
- Partitions : `Scores.tsx` (aperçu, téléchargement, zip maison `src/lib/zip.ts`)
- Repli hors ligne : `src/content/demo.ts` (copie de seed.sql)

## Données (étape 3)
- Migrations : `0001_init.sql` puis `0002_securite_rls.sql` (appliquées sur le projet). `is_admin()` vit dans le schéma `private`.
- Le connecteur Supabase annule les requêtes avec `DROP`/`DELETE` (pas de confirmation possible) : écrire les changements en `alter`/`update`/`insert`.
- Lectures publiques : `src/lib/data.ts` (`"use cache"` + `cacheTag`, repli sur `src/content/site.ts` si Supabase est injoignable). Types : `src/lib/supabase/types.ts`.
- Partitions : `scores.file_path` = chemin du bucket `scores`, ou chemin du site pour la démo (`/demo/partitions/…`) ; URL via `scoreUrl()`.
- Le sandbox Claude n'atteint ni Supabase ni Vercel en HTTP : tester les règles en SQL via le connecteur.

## Design system (étape 1)
- Tokens et utilitaires : `src/app/globals.css` (`font-display-black`, `font-display-soft`, `tech`, `container-tgl`, `.grain`, `.warm-photo`)
- Composants : `src/components/ui/` (Button, GrooveTitle, Badge, Field, Vinyl, Reveal, Page) et `src/components/layout/`
- Chaque `page.tsx` enveloppe son contenu dans `<Page>` (transitions de page)
- Skill frontend-design installé dans `.claude/skills/frontend-design/`

## Commandes
- `npm run dev` : serveur local
- `npm run build` : build de production (à lancer avant chaque push)
- `npm run lint`

## Le bœuf (appli à part, hors Sidemen)
- Appli statique sans build dans `public/boeuf/` (`index.html`, `looper.js`, `son.js`, `rec-worklet.js`, `style.css`, `logo.svg`) et ses sons enregistrés (`piano/`, `basse/`, `guitare/`, `kit/`, crédits dans l'onglet Son) : grilles d'accords, impro, looper « La boucle »
- En ligne : https://le-boeuf.vercel.app (projet Vercel `le-boeuf`, équipe culture-connect, racine `public/boeuf`, relié à ce dépôt)
- Partage d'une grille : lien `?g=…` (toute la grille est dans le lien, pas de serveur)
- Structure : parties nommées (`S.parts`, `S.form` = ordre de passage, `S.pi` = partie affichée ou -1 pour tout le morceau ; `S.ch` reste ce qui est affiché et joué) et temps par mesure `S.ts` (3 à 6)
- Import d'une chanson (porte « Les accords d'une chanson » de l'accueil) : lien `irealb://` lu dans le navigateur, ou accords tapés ; aucune grille de tiers n'est embarquée
- Scripts : `scripts/boeuf-stats.py` (statistiques d'enchaînements, comptages seulement) et `scripts/boeuf-logo.py` (dessin du logo)
