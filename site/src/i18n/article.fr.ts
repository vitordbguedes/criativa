import type { Text } from "./article.ts";

export const fr: Text = {
  skip: "Aller à l'outil",
  languages: "Langues",
  code: "Code",
  footer:
    "Projet personnel de Vitor Guedes. Construit avec des agents d'IA ; la règle métier, la décision produit et la validation sont les miennes.",
  portfolio: "Portfolio",
  copyright: "© 2026 Vitor Guedes. Tous droits réservés.",
  problem: {
    title: "Le brief part en mots et revient en image",
    body: [
      "Je travaille en stratégie de marque, en gestion de clientèle et en planning. La direction créative n'arrivait au design que par écrit : chaleureux, moderne, plein d'énergie. Chacun imaginait une photo, et l'écart n'apparaissait que lorsque la pièce revenait terminée.",
      "Dans une enquête auprès de plus de 1 700 professionnels dans plus de 70 pays, 80 % des gens du marketing ont dit écrire de bons briefs. Dans les agences créatives, 10 % étaient d'accord.",
      "J'ai fait crIAtiva pour que cette conversation ait lieu avant la mise en page, avec des photos sur la table au lieu d'adjectifs. Elle sert à celui qui écrit la demande et à celui qui dessine la pièce.",
    ],
    source: "BetterBriefs Project, publié par l'IPA en 2021",
    ask: "Les quatre photos répondent au même mot. Laquelle aviez-vous imaginée ?",
    words: ["énergie", "calme", "naturel"],
    answer: "Qui lit « {word} » dans la demande peut imaginer n'importe laquelle. {diff}",
  },
  decide: {
    title: "Comment elle décide",
    intro:
      "Lire, mettre un veto, noter et expliquer sont des règles écrites dans le code, sans modèle d'IA au milieu. Le même brief donne toujours la même planche-contact, et on peut ouvrir le calcul de n'importe quelle photo.",
    steps: [
      [
        "Lit",
        "Un lexique de direction artistique en cinq langues transforme le texte en huit axes, de la lumière au cadrage. Il comprend la négation : dans « sans avoir l'air d'un hôpital », hôpital devient un veto. Dans « sans perdre la délicatesse », délicatesse est une demande.",
      ],
      [
        "Élimine",
        "Ce que le brief interdit sort avant la note. Si c'était une pénalité, une photo d'hôpital avec une lumière parfaite entrerait quand même sur la planche.",
      ],
      [
        "Note",
        "Le sujet compte pour 50 %, l'ambiance pour 40 % et le format pour 10 %. Lumière, contraste, température, couleur et espace libre sont mesurés dans les pixels de la photo.",
      ],
      ["Varie", "Entre deux photos presque identiques, la meilleure entre, puis une qui montre une autre piste."],
      [
        "Apprend",
        "Chaque marque déplace la cible sur les axes. L'axe sur lequel les photos approuvées s'accordent prend du poids, et le brief ne sort jamais du calcul.",
      ],
      [
        "Demande",
        "Quand les meilleures photos divergent sur un point que le brief n'a pas précisé, elle en montre deux et demande.",
      ],
    ],
    scene: [
      "{all} photos, plus proches quand elles se ressemblent",
      "La ligne rouge est ce que le brief demande en lumière, couleur et espace libre",
      "{vetoed} photos éliminées",
      "Chaque colonne est une tranche de note, de la moins bonne à la meilleure",
      "{sheet} photos sur la planche contact",
      "{marks} marques, {changed} photos remplacées",
      "Les deux photos de la question",
    ],
    who: "Qui fait quoi",
    roles: [
      [
        "Modèles d'IA, une fois, avant que le site existe",
        "SigLIP 2, de Google, a relié mots et photos. Un modèle de vision a décrit chaque photo et ce qu'il faut en retenir.",
      ],
      [
        "Règle dans le code, à chaque brief",
        "Lire, mettre un veto, noter, varier, demander et construire l'explication.",
      ],
      ["Personne", "Écrire la demande, marquer les photos et approuver la planche."],
    ],
  },
  evidence: {
    title: "Ce que j'ai mesuré",
    intro:
      "Trois questions, chacune avec un test qui tourne de nouveau à chaque changement du code. Les chiffres ci-dessous viennent du fichier de résultats du dépôt.",
    reading: {
      title: "Comprend-elle le brief ?",
      text: "J'ai écrit {total} briefs avec un corrigé en cinq langues avant la première ligne du lexique et j'en ai mis {test} de côté pour l'épreuve finale.",
      finding:
        "Le sujet est le point faible : sur dix sujets qu'il désigne, environ trois n'étaient pas dans le corrigé.",
      rows: { axes: "Ambiance", avoid: "Ce qu'il faut éviter", subjects: "Sujet" },
      precision: "De ce qu'elle a signalé, quelle part était juste",
      recall: "De ce qu'il y avait à signaler, quelle part elle a trouvée",
    },
    order: {
      title: "Les premières photos sont-elles les bonnes ?",
      text: "Sur {briefs} briefs, j'ai réuni les photos choisies par chaque variante, je les ai mélangées, et chacune a reçu une note de 0 à 3 sans indication de provenance. Cela fait {judged} jugements.",
      finding:
        "La règle complète place {full} photos adaptées parmi les six premières, et la recherche par mot, {words}. La moitié de la planche demande encore un œil humain. Retirer le veto n'a pas changé ce compte sur {briefs} briefs.",
      rows: {
        full: "crIAtiva complète",
        noVeto: "Sans le veto",
        subject: "Sujet seul",
        mood: "Ambiance seule",
        words: "Recherche par mot, comme dans la première version",
        random: "Tirage au sort",
      },
      axis: "Photos adaptées parmi les six premières",
    },
    learning: {
      title: "Les marques améliorent-elles la planche ?",
      text: "J'ai simulé {people} directeurs artistiques avec un goût que l'outil ne connaît pas. À chaque marque, j'ai compté combien des 24 photos de la planche figuraient parmi les 24 préférées de chacun.",
      finding:
        "Marquer n'a presque rien changé : la planche est passée de {start} à {end} photos justes. Le brief fait déjà l'essentiel, et régler les poids sur d'autres briefs n'a pas amélioré le résultat. C'est la partie de la règle que je referais en premier.",
      axis: "marques faites",
      unit: "bonnes photos sur la planche, sur 24",
    },
    honest:
      "Les photos ont été jugées par un modèle doté de vision, le même qui a aidé à construire l'outil, et les directeurs artistiques sont simulés. Cela montre si la règle fait ce qu'elle promet. Pour savoir si elle aide une vraie équipe, seul un pilote le dira.",
    more: "Méthode, données et code de l'évaluation",
  },
  limits: {
    title: "Limites",
    items: [
      "Je n'ai pas mesuré le gain de temps. Moins d'allers-retours, c'est l'hypothèse, et la prochaine étape dit comment la tester.",
      "Le fonds est fermé, avec {n} photos. Quand il manque une bonne photo pour un mot, l'outil le signale.",
      "Les photos viennent d'Open Images, et dans une étude de 2017 plus de 32 % de celles dont le lieu était connu venaient des États-Unis. Cela pèse sur ce qu'elle montre pour « maison » ou « ville ».",
      "Il n'y a ni visage identifiable ni enfant dans le fonds. Qui a besoin d'un portrait sera mal servi.",
      "La règle ne saisit ni l'ironie ni les références à un film, un réalisateur ou une campagne.",
      "Dans vos photos et celles d'Openverse, elle mesure la lumière, le contraste, la couleur et l'espace, mais ne reconnaît pas la scène. Le sujet vient de ce que quelqu'un a écrit sur la photo.",
      "La lecture par un modèle et la recherche dans Unsplash et Pexels sont écrites et désactivées. Elles n'ont tourné que dans des tests avec des réponses simulées, car il faut un serveur et des clés.",
    ],
  },
  next: {
    title: "Prochaine étape",
    body: "Un pilote de quatre semaines avec ceux qui écrivent et ceux qui dessinent : la moitié des pièces sort avec une planche, l'autre moitié sans. Trois mesures décident s'il vaut la peine de continuer.",
    measures: [
      "Tours de corrections par pièce",
      "Temps entre le brief approuvé et la première version",
      "Note de celui qui dessine pour le matériel reçu, de 1 à 5",
    ],
  },
  record: {
    title: "Fiche du projet",
    rows: [
      ["Statut", "Prototype fonctionnel, pas encore utilisé par une équipe"],
      ["Période", "2026"],
      ["Rôle", "Produit, règle de décision, contenu et validation"],
      ["Stack", "TypeScript, React, Astro, three.js, Python, SigLIP 2"],
      ["Données", "Briefs fictifs et {n} vraies photos sous licence libre"],
      ["Tests", "{tests} automatiques, à chaque changement"],
    ],
  },
};
