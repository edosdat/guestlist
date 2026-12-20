// Textes du site. Ils passeront dans la table `site_content` (éditable depuis /admin) à l'étape 6.
// Tout ce qui est marqué « À VALIDER » est une proposition à relire.

export const guestsWall = {
  intro: "Celles et ceux qui ont pris la chaise libre. Une photo de plus à chaque concert.",
  empty: "Le mur est encore vide. Le premier invité arrive bientôt.",
  homeTitle: "Ils ont pris la chaise libre",
};

export const home = {
  tagline: "Funk toulousain. Un invité d'honneur à chaque concert.",
  principle: {
    lead: "Batterie, basse, sax et leurs complices sont",
    name: "les Sidemen",
    statement: "À chaque date, un artiste invité prend la tête d'affiche et donne le ton.",
  },
  // À VALIDER : formats et conditions réelles
  forVenues: {
    title: "Pour les salles et les programmateurs",
    items: [
      { term: "Formule", detail: "De trois à six musiciens, plus l'invité." },
      { term: "Durée", detail: "2 × 45 minutes, ou plus. On s'adapte à la soirée." },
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
      body: ["On prépare la session. À vous de la faire groover.", "Du funk, de l'énergie et de la place pour improviser."],
      cta: "Jouer avec nous",
    },
  },
} as const;

// Page « Les invités » (/invites), pour les artistes qui veulent jouer avec nous
export const guestsPage = {
  title: "Sur scène, vous êtes en tête d'affiche.",
  lead: "Avec toute la place pour improviser et jouer à votre façon.",
  cta: "Postuler comme invité",
  quote: "« Ça me tente bien, les gars, mais j'ai pas le temps de m'investir dans un nouveau groupe… »",
  answerIntro: "Notre réponse\u00a0:",
  answer: "« Et si on faisait simple\u00a0? »",
  motto: "Une répète, un concert.",
  wallTitle: "Ils ont joué avec nous",
  // À VALIDER : proposition, pas dans le document d'intégration
  program: {
    title: "Votre musique, notre groove.",
    body: "Au programme, nos morceaux rodés et quelques-uns des vôtres. Votre nom est sur l'affiche et dans toute notre promo : la session, c'est aussi votre vitrine.",
    listen: "Écouter le répertoire",
  },
  blocks: [
    {
      title: "Préparez votre session en autonomie.",
      body: "On vous fournit les partitions de nos arrangements. Avec nos vidéos de travail, jouez avec nous avant même de nous retrouver. Si une répétition vous semble utile, on la cale ensemble.",
    },
    {
      title: "Le temps d'une session, on devient votre groupe.",
      body: "Les morceaux sont rodés. On monte la session autour de vous et on s'occupe de la date, de la promo et du cachet.",
    },
  ],
} as const;

// Page « Le groupe », pour les programmateurs
export const groupPage = {
  title: "Le funk à 2 mètres du public.",
  lead: "Les musiciens font danser le public et le public fait jouer les musiciens.",
  blocks: [
    {
      title: "Des soirées qui donnent envie de revenir.",
      body: ["Renouer avec la grande tradition du live en club. Un artiste de talent qui rend chaque session inédite. Et du groove !"],
    },
    {
      title: "Le concept",
      body: [
        "Les Sidemen, c'est un groupe taillé sur mesure pour mettre un artiste à l'honneur. À chaque session, une nouvelle tête d'affiche. On tient le groove, il mène le jeu.",
      ],
    },
    {
      title: "Et le budget dans tout ça\u00a0?",
      body: [
        "On définit ensemble la formule qui convient à votre lieu et à votre public. Vous pouvez ainsi proposer un concert de funk avec un artiste professionnel, même sur une petite scène.",
        "Le budget se construit autour de sa rémunération.",
      ],
    },
  ],
  signature: "Chez nous, l'invité touche un cachet à chaque session.",
} as const;

export const band = {
  intro:
    "Les Sidemen sont nés d'une idée simple : un trio qui joue ensemble depuis longtemps, et qui garde une place libre sur scène à chaque concert.",
  concept: [
    "Le noyau, c'est une basse, une batterie et un sax. Il tient les morceaux, les arrangements et le groove. Autour, des musiciens professionnels viennent le temps d'une ou deux dates.",
    "Les invités trouvent tout en ligne avant de venir : la vidéo de travail de chaque morceau, sa structure et les partitions pour leur instrument. Ils arrivent prêts, on joue.",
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
} as const;
