import type { Text } from "./article.ts";

export const en: Text = {
  skip: "Skip to the tool",
  languages: "Languages",
  code: "Code",
  footer:
    "Personal project by Vitor Guedes. Built with Claude Code; the business rules, the product decisions and the validation are mine.",
  by: "by",
  portfolio: "Portfolio",
  copyright: "© 2026 Vitor Guedes · crIAtiva, an original project. All rights reserved.",
  pending: "The interactive photo collection is being published.",
  model: {
    label: "Example brief",
    caption:
      "This is how the crIAtiva engine reads the example brief. Each underlined word lands on the axis it moves, and the terrain rises where the words agree, up to the weight the engine gives that axis. The red line joins the targets: it is the direction the search will take. Only the mood axes are shown, because subject and vetoes depend on the photo collection. The shape of the hills is illustrative.",
    aria: "Scale model of the eight art direction axes, raised by the reading of the example brief.",
  },
  problem: {
    title: "The brief goes out in words and comes back as an image",
    body: [
      "I work in brand strategy, account management and planning at Camila. Creative direction reached design only in writing: cozy, modern, full of energy. Each person pictured a different photo, and the gap only showed when the piece came back finished.",
      "In a survey of more than 1,700 professionals in more than 70 countries, 80% of marketers said they write good briefs. Among creative agencies, 10% agreed.",
      "I made crIAtiva so this conversation happens before the layout, with photos on the table instead of adjectives. It serves the person who writes the request and the person who designs the piece.",
    ],
    source: "BetterBriefs Project, published by the IPA in 2021",
    ask: "All four photos fit the same word. Which one did you picture?",
    words: ["cozy", "energy", "simple"],
    answer: "Anyone who reads “{word}” in the request could picture any of them. {diff}",
  },
  decide: {
    title: "How it decides",
    intro:
      "Reading, vetoing, scoring and explaining are rules written in code, with no AI model in between. The same brief always gives the same contact sheet, and you can open the maths behind any photo.",
    steps: [
      [
        "Reads",
        "An art direction lexicon in five languages turns the text into eight axes, from light to framing. It understands negation: in “without looking like a hospital”, hospital becomes a veto. In “without losing the delicacy”, delicacy is a request.",
      ],
      [
        "Removes",
        "Whatever the brief forbids is removed before scoring. If it were only a penalty, a hospital photo with perfect light would still make the sheet.",
      ],
      [
        "Scores",
        "Subject counts for 50%, mood 40% and format 10%. Light, contrast, temperature, colour and free space are measured in the photo's pixels.",
      ],
      [
        "Varies",
        "Between two nearly identical photos, the better one goes in, followed by one that shows another direction.",
      ],
      [
        "Learns",
        "Each mark moves the target on the axes. The axis on which the approved photos agree gains weight, and the brief never leaves the calculation.",
      ],
      ["Asks", "When the best photos disagree on something the brief did not say, it shows two and asks."],
    ],
    who: "Who does what",
    roles: [
      [
        "AI models, once, before the site existed",
        "Google's SigLIP 2 connected words and photos. Claude described each photo and what to take from it.",
      ],
      ["Rules in code, on every brief", "Read, veto, score, vary, ask and put together the explanation."],
      ["Person", "Write the request, mark the photos and approve the board."],
    ],
  },
  evidence: {
    title: "What I measured",
    intro:
      "Three questions, each with a test that runs again on every change to the code. The numbers below come from the results file in the repository.",
    reading: {
      title: "Does it understand the brief?",
      text: "I wrote {total} briefs with an answer key in five languages before the first line of the lexicon, and set aside {test} for the final test only.",
      rows: { axes: "Mood", avoid: "What to avoid", subjects: "Subject" },
      precision: "Of what it flagged, how much was right",
      recall: "Of what there was to flag, how much it found",
    },
    order: {
      title: "Are the first photos the right ones?",
      text: "For {briefs} briefs, I pooled the photos chosen by each variant, shuffled them and gave each one a score from 0 to 3 without knowing where it came from. That makes {judged} judgements.",
      rows: {
        full: "Full crIAtiva",
        noVeto: "Without the veto",
        subject: "Subject only",
        mood: "Mood only",
        words: "Keyword search, as in the first version",
        random: "Random draw",
      },
      axis: "Suitable photos among the first six",
    },
    learning: {
      title: "How many marks until it gets it right?",
      text: "I simulated {people} art directors with a taste the tool does not know. After each mark, I counted how many of the 24 photos on the sheet were among each one's 24 favourites.",
      axis: "marks made",
      unit: "right photos on the sheet, out of 24",
    },
    honest:
      "The photos were judged by a model with vision, the same one that helped build the tool, and the art directors are simulated. This shows whether the rules do what they promise. Whether it helps a real team, only a pilot will tell.",
    more: "Evaluation method, data and code",
  },
  limits: {
    title: "Limits",
    items: [
      "I did not measure time saved. Less rework is the hypothesis, and the next step says how to test it.",
      "The collection is closed, with {n} photos. When there is no good photo for a word, the tool says so.",
      "The photos come from Open Images, and in a 2017 study more than 32% of those with a known location were from the United States. That weighs on what it shows for “home” or “city”.",
      "There are no identifiable faces and no children in the collection. Anyone who needs a portrait will be poorly served.",
      "The rules do not catch irony or references to a film, a director or a campaign.",
      "Image bank search is ready and tested, but switched off. It depends on keys I have not registered yet.",
    ],
  },
  next: {
    title: "Next step",
    body: "A four-week pilot with the people who write and the people who design: half the pieces go out with a board and half without. Three measures decide whether it is worth continuing.",
    measures: [
      "Rounds of changes per piece",
      "Time between the approved brief and the first version",
      "Score from the designer for the material received, from 1 to 5",
    ],
  },
  record: {
    title: "Project record",
    rows: [
      ["Status", "Public prototype, with a full demo"],
      ["Period", "2026"],
      ["Role", "Product, decision rules, content and validation"],
      ["Stack", "TypeScript, React, Astro, Cloudflare Workers, Claude API, Python, SigLIP 2"],
      ["Data", "Fictional briefs and {n} real photos with an open licence"],
      ["Tests", "{tests} automated, on every change"],
    ],
  },
};
