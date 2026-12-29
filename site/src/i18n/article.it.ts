import type { Text } from "./article.ts";

export const it: Text = {
  skip: "Vai allo strumento",
  languages: "Lingue",
  code: "Codice",
  footer:
    "Progetto personale di Vitor Guedes. Costruito con agenti di IA; la regola di business, la decisione di prodotto e la validazione sono mie.",
  portfolio: "Portfolio",
  copyright: "© 2026 Vitor Guedes. Tutti i diritti riservati.",
  problem: {
    title: "Il brief parte in parole e torna in immagine",
    body: [
      "Lavoro in strategia di marca, account e pianificazione. La direzione creativa arrivava al design solo per iscritto: accogliente, moderno, pieno di energia. Ognuno immaginava una foto diversa, e la differenza veniva fuori solo quando il pezzo tornava finito.",
      "In un sondaggio su più di 1.700 professionisti in più di 70 paesi, l'80% di chi lavora nel marketing ha detto di scrivere buoni brief. Nelle agenzie creative, era d'accordo il 10%.",
      "Ho creato crIAtiva perché questa conversazione avvenga prima del layout, con le foto sul tavolo al posto degli aggettivi. Serve a chi scrive la richiesta e a chi disegna il pezzo.",
    ],
    source: "BetterBriefs Project, pubblicato dall'IPA nel 2021",
    ask: "Le quattro foto rispondono alla stessa parola. Quale avevi immaginato?",
    words: ["energia", "calma", "naturale"],
    answer: "Chi legge “{word}” nella richiesta può immaginare una qualsiasi di queste. {diff}",
  },
  decide: {
    title: "Come decide",
    intro:
      "Leggere, porre il veto, dare il punteggio e spiegare sono regole scritte nel codice, senza un modello di IA in mezzo. Lo stesso brief dà sempre lo stesso foglio di provini, e si può aprire il conto di qualsiasi foto.",
    steps: [
      [
        "Legge",
        "Un lessico di direzione artistica in cinque lingue trasforma il testo in otto assi, dalla luce all'inquadratura. Capisce la negazione: in “senza sembrare un ospedale”, ospedale diventa un veto. In “senza perdere la delicatezza”, delicatezza è una richiesta.",
      ],
      [
        "Elimina",
        "Quello che il brief vieta esce prima del punteggio. Se fosse una penalità, una foto di ospedale con una luce perfetta entrerebbe comunque nel foglio.",
      ],
      [
        "Dà il punteggio",
        "Il soggetto vale il 50%, il clima il 40% e il formato il 10%. Luce, contrasto, temperatura, colore e spazio libero si misurano nei pixel della foto.",
      ],
      ["Varia", "Tra due foto quasi uguali entra la migliore, e poi una che mostri un'altra strada."],
      [
        "Impara",
        "Ogni segno sposta l'obiettivo sugli assi. L'asse su cui le foto approvate concordano guadagna peso, e il brief non esce mai dal conto.",
      ],
      [
        "Chiede",
        "Quando le foto migliori non sono d'accordo su qualcosa che il brief non ha detto, ne mostra due e chiede.",
      ],
    ],
    scene: [
      "{all} foto, più vicine quando si somigliano",
      "La linea rossa è ciò che il brief chiede per luce, colore e spazio libero",
      "{vetoed} foto eliminate",
      "Ogni colonna è una fascia di punteggio, dalla peggiore alla migliore",
      "{sheet} foto nel provino",
      "{marks} segni, {changed} foto sostituite",
      "Le due foto della domanda",
    ],
    who: "Chi fa cosa",
    roles: [
      [
        "Modelli di IA, una volta, prima che il sito esistesse",
        "SigLIP 2, di Google, ha collegato parole e foto. Un modello con visione ha descritto ogni foto e cosa prenderne.",
      ],
      [
        "Regola nel codice, a ogni brief",
        "Leggere, porre il veto, dare il punteggio, variare, chiedere e comporre la spiegazione.",
      ],
      ["Persona", "Scrivere la richiesta, segnare le foto e approvare la tavola."],
    ],
  },
  evidence: {
    title: "Cosa ho misurato",
    intro:
      "Tre domande, ognuna con un test che riparte a ogni modifica del codice. I numeri qui sotto vengono dal file dei risultati nel repository.",
    reading: {
      title: "Capisce il brief?",
      text: "Ho scritto {total} brief con le risposte corrette in cinque lingue prima della prima riga del lessico e ne ho messi da parte {test} solo per la prova finale.",
      finding: "Il soggetto è il punto debole: su dieci soggetti che indica, circa tre non erano nella soluzione.",
      rows: { axes: "Clima", avoid: "Cosa evitare", subjects: "Soggetto" },
      precision: "Di ciò che ha indicato, quanto era giusto",
      recall: "Di ciò che c'era da indicare, quanto ha trovato",
    },
    order: {
      title: "Le prime foto sono quelle giuste?",
      text: "Per {briefs} brief ho riunito le foto scelte da ogni variante, le ho mescolate, e ognuna ha ricevuto un voto da 0 a 3 senza indicazione della provenienza. Sono {judged} giudizi.",
      finding:
        "La regola completa mette {full} foto adatte tra le prime sei, e la ricerca per parola {words}. Metà del foglio ha ancora bisogno di un occhio umano. Togliere il veto non ha cambiato questo conto in {briefs} brief.",
      rows: {
        full: "crIAtiva completa",
        noVeto: "Senza il veto",
        subject: "Solo soggetto",
        mood: "Solo clima",
        words: "Ricerca per parola, come nella prima versione",
        random: "Sorteggio",
      },
      axis: "Foto adatte tra le prime sei",
    },
    learning: {
      title: "I segni migliorano il foglio?",
      text: "Ho simulato {people} art director con un gusto che lo strumento non conosce. A ogni segno ho contato quante delle 24 foto del foglio erano tra le 24 preferite di ognuno.",
      finding:
        "I segni hanno aiutato pochissimo: il foglio è passato da {start} a {end} foto giuste. Il brief fa già la maggior parte del lavoro, e regolare i pesi su altri brief non ha migliorato il risultato. È la parte della regola che rifarei per prima.",
      axis: "segni fatti",
      unit: "foto giuste nel foglio, su 24",
    },
    honest:
      "A giudicare le foto è stato un modello con visione, lo stesso che ha aiutato a costruire lo strumento, e gli art director sono simulati. Questo mostra se la regola fa quello che promette. Se aiuta davvero un team, lo dirà solo un pilota.",
    more: "Metodo, dati e codice della valutazione",
  },
  limits: {
    title: "Limiti",
    items: [
      "Non ho misurato il tempo risparmiato. Meno rilavorazioni è l'ipotesi, e il prossimo passo dice come verificarla.",
      "L'archivio è chiuso, con {n} foto. Quando manca una buona foto per una parola, lo strumento lo segnala.",
      "Le foto vengono da Open Images, e in uno studio del 2017 più del 32% di quelle con un luogo noto erano degli Stati Uniti. Questo pesa su ciò che mostra per “casa” o “città”.",
      "Nell'archivio non ci sono volti riconoscibili né bambini. Chi ha bisogno di un ritratto sarà servito male.",
      "La regola non coglie l'ironia né i riferimenti a un film, a un regista o a una campagna.",
      "Nelle tue foto e in quelle di Openverse misura luce, contrasto, colore e spazio, ma non riconosce la scena. Il soggetto viene da ciò che qualcuno ha scritto sulla foto.",
      "La lettura con un modello e la ricerca su Unsplash e Pexels sono scritte e spente. Hanno girato solo in test con risposte simulate, perché servono un server e delle chiavi.",
    ],
  },
  next: {
    title: "Prossimo passo",
    body: "Un pilota di quattro settimane con chi scrive e chi disegna: metà dei pezzi esce con la tavola e metà senza. Tre misure decidono se vale la pena continuare.",
    measures: [
      "Giri di modifiche per pezzo",
      "Tempo tra il brief approvato e la prima versione",
      "Voto di chi disegna al materiale ricevuto, da 1 a 5",
    ],
  },
  record: {
    title: "Scheda del progetto",
    rows: [
      ["Stato", "Prototipo funzionante, non ancora usato da un team"],
      ["Periodo", "2026"],
      ["Ruolo", "Prodotto, regola di decisione, contenuti e validazione"],
      ["Stack", "TypeScript, React, Astro, three.js, Python, SigLIP 2"],
      ["Dati", "Brief di fantasia e {n} foto reali con licenza libera"],
      ["Test", "{tests} automatici, a ogni modifica"],
    ],
  },
};
