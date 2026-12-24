// Les guides promis à la fin des vidéos « Nox t'explique · Astuce ».
// Règle de l'auteur (21 décembre 2026) : une promesse n'est jamais fausse. Chaque mot à commenter
// renvoie à un guide qui existe déjà, publié avant la vidéo, avec ses sources et la date de vérification.
// Le contrôle des épisodes refuse un « Commente … » sans guide ici et sans page dans guides/.
export const GUIDES = {
  COURS: {
    titre: 'Réviser un cours de 120 pages avec Gemini Notebook',
    points: ['Les 4 étapes, dans l\'ordre', 'Les limites du compte gratuit', 'Le piège à vérifier', 'Le prompt prêt à copier'],
    page: 'guides/cours.html',
    verifie: '21 décembre 2026',
  },
  PROMPT: {
    titre: 'La règle des 3 blocs pour écrire un prompt',
    points: ['Les 3 blocs, avec des exemples', 'Le modèle prêt à copier', 'L\'exemple de Tobi', 'Le piège à vérifier'],
    page: 'guides/prompt.html',
    verifie: '21 décembre 2026',
  },
  MVP: {
    titre: 'Tester son idée avant de coder',
    points: ['La checklist en 3 étapes', 'Le prompt pour ta page', 'La règle d\'or des 10 inscrits', 'Ce que dit la loi sur les e-mails'],
    page: 'guides/mvp.html',
    verifie: '21 décembre 2026',
  },
ORAL: {
    titre: "S'entraîner à un entretien avec le mode vocal",
    points: ['Ouvrir le mode vocal', 'Le prompt du recruteur strict', 'Le piège du « défaut »', '5 questions qui reviennent'],
    page: 'guides/oral.html',
    verifie: '22 décembre 2026',
  },
  MOTS: {
    titre: "10 tics qui trahissent un texte écrit par l'IA",
    points: ['Les 10 expressions', 'La règle du fait chiffré', 'Le prompt de relecture'],
    page: 'guides/mots.html',
    verifie: '22 décembre 2026',
  },
  ZERO: {
    titre: 'Lancer son projet à 0 €',
    points: ['Carrd, Canva, Tally', 'Quand commencer à payer', 'Ce que dit la loi sur les e-mails'],
    page: 'guides/zero.html',
    verifie: '22 décembre 2026',
  },
  VIDEO: {
    titre: 'Résumer une vidéo YouTube avec les minutes exactes',
    points: ['Coller le lien dans Gemini', 'Le prompt en 4 lignes', 'Les 2 passages à vérifier'],
    page: 'guides/video.html',
    verifie: '25 décembre 2026',
  },
  VOCAL: {
    titre: 'Écrire en parlant : le nettoyeur de dictée',
    points: ['Dicter en vrac', 'Le prompt qui garde ton ton', 'Variantes mail pro et plan'],
    page: 'guides/vocal.html',
    verifie: '25 décembre 2026',
  },
  CHECK: {
    titre: 'Reconnaître un faux SMS avant de cliquer',
    points: ['Les 4 réflexes', 'Le prompt pour ta capture', 'Colis, impôts, Ameli, banque', 'Que faire si tu as cliqué'],
    page: 'guides/check.html',
    verifie: '25 décembre 2026',
  },
};

// Ce que doit contenir un guide pour être publié (vérifié par tools/controle-episodes.mjs) :
export const CONTENU_GUIDE = [
  'ce que l\'outil fait, en une phrase',
  'les étapes, dans l\'ordre, avec l\'adresse officielle',
  'ce qui est gratuit et ses limites',
  'le piège, dit honnêtement',
  'un exemple prêt à copier',
  'les sources et la date de vérification',
];
