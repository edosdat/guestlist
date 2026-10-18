# CLAUDE.md — The Guest List

@AGENTS.md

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

## Prochaine étape
**Étape 1 du brief** : design system (tokens couleurs, typos Fraunces / DM Sans / JetBrains Mono via `next/font`, grain, composants de base) et layout global.

## Commandes
- `npm run dev` : serveur local
- `npm run build` : build de production (à lancer avant chaque push)
- `npm run lint`
