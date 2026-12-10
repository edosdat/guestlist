// Textes du site. Ils passeront dans la table `site_content` (éditable depuis /admin) à l'étape 6.
// Tout ce qui est marqué « À VALIDER » est une proposition à relire.

export const guestsWall = {
  intro: "Celles et ceux qui ont pris la chaise libre. Une photo de plus à chaque concert.",
  empty: "Le mur est encore vide. Le premier invité arrive bientôt.",
  homeTitle: "Ils ont pris la chaise libre",
};

export const home = {
  tagline: "Funk toulousain. Un artiste invité en tête d'affiche à chaque concert.",
  principle: {
    title: "Trois musiciens à demeure, une chaise de plus à chaque concert.",
    body: [
      "Basse, batterie, sax : le noyau ne bouge pas. Autour, des musiciens invités qui changent d'une date à l'autre, une voix, des cuivres, des percussions.",
      "Pour une salle, c'est un groupe rodé avec un concert qui ne se répète jamais tout à fait.",
    ],
  },
  // À VALIDER : formats et conditions réelles
  forVenues: {
    title: "Pour les salles et les programmateurs",
    items: [
      { term: "Formule", detail: "Trio, ou de quatre à six musiciens avec les invités." },
      { term: "Durée", detail: "Deux sets de 45 minutes, ou un set long. On s'adapte à la soirée." },
      { term: "Lieux", detail: "Bars, salles de concert, festivals, soirées privées." },
      { term: "Technique", detail: "Fiche technique et plan de scène envoyés sur demande." },
    ],
  },
  doors: {
    book: {
      title: "Vous programmez\u00a0?",
      body: "Dites-nous la date, le lieu et l'ambiance. On revient vers vous rapidement.",
      cta: "Nous booker",
    },
    play: {
      title: "Vous jouez\u00a0?",
      body: "Répertoire, partitions et vidéos de travail sont en ligne. Choisissez une date ouverte.",
      cta: "Jouer avec nous",
    },
  },
} as const;

export const band = {
  intro:
    "Les Sidemen sont nés d'une idée simple : un trio qui joue ensemble depuis longtemps, et qui garde une place libre sur scène à chaque concert.",
  concept: [
    "Le noyau, c'est une basse, une batterie et un sax. Il tient les morceaux, les arrangements et le groove. Autour, des musiciens professionnels viennent le temps d'une ou deux dates.",
    "Les invités trouvent tout en ligne avant de venir : la vidéo de travail de chaque morceau, sa structure et les partitions pour leur instrument. Ils arrivent prêts, on joue.",
    "Sur certaines dates, dites solidaires, le trio ne se paie pas et le cachet est reversé aux invités.",
  ],
  // Repli si Supabase est injoignable : les vrais membres sont dans la table `members`
  members: [
    { name: "Matthieu", instrument: "Basse", bio: "Une phrase sur le bassiste." },
    { name: "Pierre", instrument: "Batterie", bio: "Une phrase sur le batteur." },
    { name: "Eloi", instrument: "Saxophone", bio: "Une phrase sur le saxophoniste." },
  ],
  influences: {
    artists: ["The Souljazz Orchestra", "Events", "Bolivard"],
    styles: ["afrobeat", "funk des années 70", "soul jazz", "rare groove"],
    note: "Bolivard, c'est notre côté pince-sans-rire : un texte absurde, dit très sérieusement, sur un groove impeccable.",
  },
} as const;

export const musicians = {
  intro:
    "Vous êtes musicien professionnel et le funk vous parle ? Venez jouer une ou deux dates avec le trio. Tout ce qu'il faut pour préparer est ici, en accès libre.",
  steps: [
    {
      title: "Choisissez vos morceaux",
      body: "Parcourez le répertoire. Chaque morceau a sa vidéo de travail, sa structure et ses partitions pour votre instrument.",
    },
    {
      title: "Préparez-les chez vous",
      body: "Jouez sur la vidéo, section par section. Vous arrivez en sachant où sont les thèmes, les solos et les relances.",
    },
    {
      title: "Proposez-vous sur une date",
      body: "Dans les dates ouvertes, choisissez un concert et envoyez votre candidature. On vous répond pour caler une répétition.",
    },
  ],
  prepare: [
    "Regardez la vidéo de travail en entier une première fois, sans jouer.",
    "Touchez les sections sous la vidéo pour reprendre un passage autant de fois que nécessaire.",
    "Téléchargez la partition de votre transposition : ut, si bémol, mi bémol ou clé de fa.",
    "Les notes de jeu disent ce qui ne s'écrit pas : qui relance, combien de tours de solo, où on baisse.",
  ],
  solidarity: {
    title: "Les dates solidaires",
    body: "Sur certaines dates, le trio ne se paie pas : tout le cachet est reversé aux musiciens invités. Elles sont signalées dans les dates ouvertes.",
  },
} as const;
