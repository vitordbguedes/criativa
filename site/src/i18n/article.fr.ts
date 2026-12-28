import type { Text } from "./article.ts";

export const fr: Text = {
  skip: "Aller à l'outil",
  languages: "Langues",
  code: "Code",
  footer:
    "Projet personnel de Vitor Guedes. Construit avec Claude Code ; la règle métier, la décision produit et la validation sont les miennes.",
  by: "par",
  portfolio: "Portfolio",
  copyright: "© 2026 Vitor Guedes · crIAtiva, projet original. Tous droits réservés.",
  pending: "Le fonds interactif de l'outil est en cours de publication.",
  model: {
    label: "Brief d'exemple",
    caption:
      "Voici la lecture que le moteur de crIAtiva fait du brief d'exemple. Chaque mot souligné tombe sur l'axe qu'il déplace, et le relief monte là où les mots s'accordent, jusqu'au poids que le moteur donne à l'axe. La ligne rouge relie les cibles : c'est la direction que suivra la recherche. Seuls les axes d'ambiance entrent ici, car le sujet et les vetos dépendent du fonds. La forme des reliefs est illustrative.",
    aria: "Maquette des huit axes de direction artistique, avec le relief de la lecture du brief d'exemple.",
  },
  problem: {
    title: "Le brief part en mots et revient en image",
    body: [
      "Je travaille en stratégie de marque, en gestion de clientèle et en planning chez Camila. La direction créative n'arrivait au design que par écrit : chaleureux, moderne, plein d'énergie. Chacun imaginait une photo, et l'écart n'apparaissait que lorsque la pièce revenait terminée.",
      "Dans une enquête auprès de plus de 1 700 professionnels dans plus de 70 pays, 80 % des gens du marketing ont dit écrire de bons briefs. Dans les agences créatives, 10 % étaient d'accord.",
      "J'ai fait crIAtiva pour que cette conversation ait lieu avant la mise en page, avec des photos sur la table au lieu d'adjectifs. Elle sert à celui qui écrit la demande et à celui qui dessine la pièce.",
    ],
    source: "BetterBriefs Project, publié par l'IPA en 2021",
    ask: "Les quatre photos répondent au même mot. Laquelle aviez-vous imaginée ?",
    words: ["chaleureux", "énergie", "simple"],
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
    who: "Qui fait quoi",
    roles: [
      [
        "Modèles d'IA, une fois, avant que le site existe",
        "SigLIP 2, de Google, a relié mots et photos. Claude a décrit chaque photo et ce qu'il faut en retenir.",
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
      rows: { axes: "Ambiance", avoid: "Ce qu'il faut éviter", subjects: "Sujet" },
      precision: "De ce qu'elle a signalé, quelle part était juste",
      recall: "De ce qu'il y avait à signaler, quelle part elle a trouvée",
    },
    order: {
      title: "Les premières photos sont-elles les bonnes ?",
      text: "Sur {briefs} briefs, j'ai réuni les photos choisies par chaque variante, je les ai mélangées et j'ai donné à chacune une note de 0 à 3 sans savoir d'où elle venait. Cela fait {judged} jugements.",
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
      title: "Combien de marques avant de viser juste ?",
      text: "J'ai simulé {people} directeurs artistiques avec un goût que l'outil ne connaît pas. À chaque marque, j'ai compté combien des 24 photos de la planche figuraient parmi les 24 préférées de chacun.",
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
      "La recherche dans les banques d'images est prête et testée, mais désactivée. Elle dépend de clés que je n'ai pas encore enregistrées.",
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
      ["Statut", "Prototype public, avec démonstration complète"],
      ["Période", "2026"],
      ["Rôle", "Produit, règle de décision, contenu et validation"],
      ["Stack", "TypeScript, React, Astro, Cloudflare Workers, API de Claude, Python, SigLIP 2"],
      ["Données", "Briefs fictifs et {n} vraies photos sous licence libre"],
      ["Tests", "{tests} automatiques, à chaque changement"],
    ],
  },
};
