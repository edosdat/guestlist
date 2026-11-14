# Brief — Site web de The Guest List

> **Nouveau nom (novembre 2026) : le groupe s'appelle désormais Les Sidemen.** Le site affiche « Les Sidemen » partout ; le reste du brief s'applique tel quel (dépôt, projet Supabase et adresse Vercel gardent le nom technique `guestlist`).

## 1. Le projet
**The Guest List** est un groupe de funk de Toulouse. Le noyau dur est un trio basse, batterie et sax. Autour de lui gravitent des musiciens invités : le nom du groupe est le concept.

Le site a deux publics, donc deux espaces :
1. **Public / pros (par défaut)** : les salles, bars et programmateurs. Objectif : donner envie de booker le groupe. Il faut de l'ambiance, une vidéo de présentation, des photos, et faire pro.
2. **Espace musiciens** : les musiciens qui veulent jouer avec nous. Ils y récupèrent le répertoire, nos vidéos de travail, les partitions et la structure des morceaux, comprennent le principe, et se positionnent sur des dates.

**Univers musical :** funk aux couleurs afro et jazz, dans la lignée de **The Souljazz Orchestra** et d'Events. Nous jouons aussi du **Bolivard** (« La Vie »), c'est-à-dire de l'absurde pince-sans-rire sur un groove : c'est notre côté drôle et notre signature.

**Le principe pour les musiciens invités :** des pros peuvent venir jouer avec nous sur une ou deux dates. Sur certaines dates, dites **« dates solidaires »**, le trio ne se paie pas et le cachet est reversé au(x) musicien(s) invité(s).

## 2. Stack (décidée, ne pas changer)
- **Next.js** (App Router) + **TypeScript** + **Tailwind CSS**
- **Motion** (Framer Motion) pour les animations ; **Lenis** pour le smooth scroll
- **Supabase** : Postgres, Auth et Storage (pour les PDF de partitions et les images)
- **YouTube IFrame Player API** pour les vidéos, avec contrôle du temps de lecture
- Déploiement sur **Vercel**. Le repo est `edosdat/guestlist`.
- Utilise le skill **frontend-design** pour toute la partie visuelle.

## 3. Direction artistique
**Ce qu'on veut :** un site vibrant, chaud, fluide et mémorable. Rien qui ressemble à un template.

- **Esthétique :** rare groove des années 70 et pochette de vinyle. Grain de film léger en overlay, photos traitées chaudes, gros contrastes.
- **Palette :**
  - noir profond `#141110`
  - crème `#F3E9D7`
  - orange brûlé `#D9531E`
  - jaune moutarde `#E3A62F`
  - accent vert bouteille `#1F4D3A`
- **Typographies :**
  - titres en **Fraunces**, graisse Black, très grand, serrée, avec un peu de « soft » 70s
  - texte courant en **DM Sans**
  - infos techniques (tempo, tonalité, timecodes) en **JetBrains Mono**
- **Mouvement :**
  - transitions de page soignées
  - révélations au scroll
  - titres qui « groovent » légèrement au survol
  - un élément de vinyle ou d'onde qui réagit au scroll
  - tout doit rester fluide sur mobile et respecter `prefers-reduced-motion`
- **Ton des textes :**
  - la façade est sérieuse et pro
  - des touches d'**absurde à la Bolivard** dans les détails : microcopy des boutons, page 404, messages de confirmation et d'erreur, un easter egg caché
  - ne jamais reproduire de paroles existantes, écrire nos propres phrases
  - Bolivard est une **signature, pas l'identité** : la page d'accueil reste crédible pour un programmateur
- **Mobile first.** Beaucoup de visiteurs arriveront depuis un lien envoyé par message.

## 4. Pages et contenu

### Espace public
- **Accueil**
  - hero plein écran avec la vidéo de présentation en boucle, muette, et un bouton pour la lancer avec le son
  - le nom en très grand, une accroche en une phrase
  - deux CTA : « Nous booker » et « Jouer avec nous »
- **Le groupe**
  - le concept (trio + invités)
  - les 3 membres avec photo, instrument et une phrase
  - les influences
- **Vidéos** : une sélection de lives
- **Agenda** : les dates à venir et passées
- **Booking** : formulaire (nom, structure ou salle, ville, date souhaitée, message). Les demandes sont stockées en base. L'envoi d'email viendra plus tard, car l'adresse n'est pas encore définie.
- **Footer** : réseaux sociaux et lien vers l'espace musiciens

### Espace musiciens (ouvert à tous, sans compte)
- **Comment ça marche** : le principe, comment préparer un morceau, comment venir jouer, ce que sont les dates solidaires
- **Répertoire** : une grille de morceaux filtrable par style, tonalité et tempo
- **Page morceau** (la page la plus importante, à soigner particulièrement) :
  - le lecteur YouTube de notre vidéo de travail
  - sous la vidéo, la **structure cliquable** : une timeline de sections (Intro, Thème A, Thème B, Solos, Pont, Outro…) avec leurs timecodes
    - un clic sur une section fait sauter la vidéo au bon moment
    - la section en cours est surlignée pendant la lecture
    - un nombre de mesures optionnel par section
  - les infos : tonalité, tempo, feel, notes de jeu
  - les **partitions par instrument** : Ut, Sib, Mib et clé de fa
    - aperçu PDF intégré
    - téléchargement de chaque partition
    - un bouton « tout télécharger »
- **Dates ouvertes** : la liste des dates où l'on cherche des invités, avec un badge « Date solidaire, cachet reversé aux invités »
  - formulaire de candidature : nom, instrument, email, lien vers une vidéo, message
  - chaque candidature est stockée en base

### Admin (`/admin`)
- **Accès :** connexion Supabase par magic link. Seuls les emails présents dans une liste blanche (table `admins`) peuvent entrer.
- **Morceaux** (CRUD)
  - coller une URL YouTube : extraction automatique de l'ID et de la miniature
  - upload des PDF par glisser-déposer, en indiquant l'instrument ou la transposition
- **Éditeur de structure**
  - la vidéo joue dans l'admin
  - un bouton « Marquer ici » crée une section au timecode courant
  - les sections sont éditables et réordonnables
- **Dates** (CRUD), avec un flag « solidaire » et un flag « cherche des invités »
- **Candidatures** et **demandes de booking** : listes consultables, avec un statut (nouveau, traité)
- **Contenus du site** : textes de présentation, membres, vidéo d'accueil, photos

## 5. Modèle de données (Supabase)
- `songs`
  - id, slug, title, artist_original, style, key, tempo, feel, notes
  - youtube_id, cover_url, published, created_at
- `song_sections`
  - id, song_id, label, start_seconds, bars, position
- `scores`
  - id, song_id, instrument_label, transposition (C, Bb, Eb ou F_clef), file_path
- `gigs`
  - id, date, venue, city, description
  - is_solidarity, seeking_guests, published
- `guest_applications`
  - id, gig_id (nullable), name, instrument, email, video_url, message, status, created_at
- `booking_requests`
  - id, name, organization, city, wished_date, email, phone, message, status, created_at
- `members`
  - id, name, instrument, bio, photo_url, position
- `site_content` : clé / valeur pour les textes éditables
- `admins` : email

**Sécurité (RLS) :**
- lecture publique des contenus publiés
- insertion publique uniquement sur `guest_applications` et `booking_requests`
- tout le reste est réservé aux admins
- Storage : un bucket `scores` en lecture publique, l'écriture étant réservée aux admins

## 6. Assets
Les photos, la vidéo de présentation et le logo existent. Prévois des emplacements clairement nommés dans `/public/media/`, avec des placeholders élégants en attendant :
- `hero.mp4`
- `logo.svg`
- `photo-*.jpg`

Le tout devra être remplaçable sans toucher au code.

## 7. Qualité attendue
- **Performance :** score Lighthouse supérieur à 90 sur mobile, images optimisées (`next/image`), vidéo du hero légère avec un poster.
- **Accessibilité :** contrastes AA, navigation au clavier, textes alternatifs.
- **SEO :** métadonnées, Open Graph soigné (le lien partagé à un programmateur doit être beau), sitemap.
- **Données de démonstration :** 3 morceaux fictifs avec structure et partitions factices, 3 dates, pour voir le site rempli dès le premier lancement.

## 8. Ordre de livraison
1. Setup du projet, design system (tokens, typos, composants de base) et layout
2. Accueil et page « Le groupe » : la claque visuelle d'abord
3. Supabase : schéma, RLS, données de démonstration
4. Répertoire et page morceau, avec la structure cliquable synchronisée à la vidéo
5. Agenda, dates ouvertes, candidature et formulaire de booking
6. Admin complet
7. Finitions : microcopy à la Bolivard, page 404, easter egg, audit de performance et d'accessibilité, déploiement Vercel
   - le README doit documenter les variables d'environnement

À chaque étape, montre-moi le résultat avant de passer à la suivante.

## 9. Plus tard (hors périmètre)
- Nom de domaine
- Email de booking et notifications par email (via Resend)
- Éventuellement : comptes musiciens et accès restreint
