import type { Lexicon } from "./format.ts";

export const it: Lexicon = {
  axes: {
    light: [
      "scur*, oscur*, buio, buia, cup*, notte!, notti!, notturn*, penombra, poca luce, luce bassa, sfondo nero, sfondo scuro, misterios*, crepuscolo!, luci del palco!, lume di candela!, neon!, ~intimista, ~drammatic*",
      "chiar*, luminos*, illuminat*, soleggiat*, sole!, solare, solari, luce naturale, luce del giorno, luce del mattino, mezzogiorno, mattina!, mattino!, alba!, brillante, brillanti, sfondo bianco, radios*, cielo aperto!, arios*, ~estate!, ~estiv*, ~bianco, ~bianca",
    ],
    contrast: [
      "morbid*, soffic*, delicat*, diffus*, nebbia!, foschia!, bruma!, nuvolos*, luce morbida, luce diffusa, toni pastello, pastello, etere*, sottile, basso contrasto, tenue, tenui, ~tranquill*",
      "luce dura, luce forte, sole forte, contrast*, drammatic*, alto contrasto, forte contrasto, ombra netta, ombre nette, ombre dure, luce cruda, controluce!, silhouette!, sagoma!, sagome!, intens*, flash, ~forte, ~forti, ~grafic*, ~bianco e nero, ~tes*, ~audac*",
    ],
    temperature: [
      "freddo, fredda, freddi, fredde, gelid*, gelo, inverno!, invernal*, neve!, bluastr*, toni freddi, luce fredda, congelat*, glacial*, ~blu, ~azzurr*, ~metallic*",
      "caldo, calda, caldi, calde, calore, accoglient*, affettuos*, dorat*, tramonto!, tramonti!, ora d oro, fuoco!, camino!, tropical*, toni terra, terros*, intim*, ~estate!, ~estiv*, ~soleggiat*, ~autunno!, ~arancion*, ~giall*",
    ],
    color: [
      "neutr*, sobri*, discret*, bianco e nero, monocrom*, minimal*, pochi colori, poco colore, colori neutri, toni neutri, colori tenui, desaturat*, spent*, contenut*, toni pastello, grigio, grigi, grigia, beige, auster*, ~clean, ~seri*, ~elegant*, ~sofisticat*",
      "colorat*, molto colore, tanti colori, vibrant*, colori vivaci, vivace, vivaci, colori accesi, colori forti, satur*, pop, psichedelic*, allegr*, festos*, tropical*, blocchi di colore, giocos*, carnevale!, ~neon!, ~divertent*, ~giovan*",
    ],
    air: [
      "pien*, affollat*, denso, densa, disordin*, caotic*, caos, folla!, folle!, massimalis*, strett*, ~rumoros*, ~esagerat*",
      "minimal*, pulit*, vuot*, spazio vuoto, spazio libero, spazio per il testo, spazio per testo, spazio bianco, spazio negativo, tanto spazio, molto spazio, respiro, arios*, sfondo liscio, sfondo neutro, sfondo pulito, tinta unita, ampio, ampia, ampiezza, immens*, cielo limpido!, cielo sereno!, ~semplic*, ~silenzio",
    ],
    people: [
      "natura morta, solo il prodotto, oggetto solo, ~paesaggio!, ~paesaggi!, ~deserto!",
      "gente, persona, persone, uman*, ritratt*, volto, volti, viso, visi, squadra, folla!, amico, amici, amica, amiche, famiglia!, famiglie!, coppia!, corpo!, corpi!, lavorator*!, atleta!, atleti!, ballerin*!, anzian*!, ~mani!, ~mano!, ~danza!, ~giovani",
    ],
    motion: [
      "calm*, seren*, paus*, senza fretta, ferm*, quiet*, silenz*, static*, immobil*, tranquill*, contemplativ*, ripos*, medita*, lent*, piano piano, pace, rilass*, introspettiv*",
      "movimento, in movimento, veloc*, corsa!, corse!, correre!, correndo!, energia, energic*, dinamic*, azione, agil*, rapid*, salto!, salti!, saltare, danza!, danzare!, agitat*, adrenalin*, frenetic*, scie di luce!, scie luminose!, ~ritmo, ~flusso, ~allen*, ~sport*!",
    ],
    distance: [
      "dettaglio, dettagli, particolare, primo piano, primissimo piano, da vicino, ravvicinat*, textur*!, trama!, macro, mani!, mano!, minuzios*, intimista, ~vicin*, ~tessuto!, ~pelle!",
      "paesaggio!, paesaggi!, panoram*, campo lungo, campo largo, vista aerea!, aere*, orizzonte!, da lontano, vista ampia, immens*, enorm*, cielo aperto!, grandios*, infinit*, ~ampio, ~ampia, ~montagna!, ~montagne!, ~strada!",
    ],
  },
  formats: {
    post: "post, feed, instagram",
    carousel: "carosello, caroselli",
    video: "video, reel, reels, story, storie, tiktok, verticale, filmato",
    ooh: "ooh, affissione, affissioni, cartellone, cartelloni, billboard",
    site: "sito, sito web, pagina, landing, hero",
    packaging: "confezione, confezioni, packaging, etichetta, etichette, imballaggio",
    identity: "identita, identita visiva, logotipo",
    event: "evento, eventi, scenografia, fondale",
  },
  negation:
    "senza, non, niente, nulla di, nulla, ne, mai, evitare, evita, evitando, lontano da, invece di, al posto di, meno",
  notNegation:
    "senza perdere, senza rinunciare a, non solo, non soltanto, niente meno che, senza paura di, senza fretta",
  listNegation: "evitare, evita, evitando",
  contrast: "ma, pero, bensi, voglio, vogliamo, preferisco, preferiamo",
  and: "e, ed, o, oppure, ne",
  restart: "con, voglio, vogliamo, molto, molta, tanto, tanta",
  more: "molto, molta, molti, molte, tanto, tanta, davvero, assai, super, estremamente, total*",
  less: "un po, leggermente, lievemente, quasi, un tocco di",
  people: "gente, persona, persone, nessuno, modello, modelli, modella",
  ignore:
    "a, il, lo, la, l, i, gli, le, un, uno, una, di, d, del, dello, della, dell, dei, degli, delle, in, nel, nello, nella, nell, nei, negli, nelle, su, sul, sulla, sull, sui, sulle, da, dal, dalla, dall, dai, dalle, al, allo, alla, all, ai, agli, alle, per, con, che, se, o, e, ed, io, tu, lui, lei, noi, voi, loro, mio, mia, suo, sua, nostro, nostra, questo, questa, questi, queste, quello, quella, qui, li, gia, piu, meno, molto, molta, molti, molte, tanto, tanta, cosi, solo, fino, sopra, tra, fra, dopo, prima, durante, quando, dove, come, perche, chi, quale, quali, ogni, altro, altra, altri, altre, tutto, tutta, tutti, tutte, stesso, stessa, essere, avere, fare, dare, andare, potere, deve, devono, voglio, vogliamo, serve, sembrare, sembra, sembri, sensazione, tipo, cosa, cose, volta, giorno, anno, anni, annuale, settimana, ora, parte, lato, mezzo, fine, inizio, nuovo, nuova, nuovi, nuove, primo, prima, primi, secondo, terzo, grande, grandi, piccolo, piccola, buono, buona, migliore, reale, reali, vero, vera, verita, campagna, campagne, lancio, pezzo, pezzi, post, feed, carosello, storie, reels, video, affissione, ooh, banner, manifesto, annuncio, annunci, sito, landing, pagina, confezione, etichetta, identita, logo, marca, marchio, brand, cliente, clienti, pubblico, consumatore, consumatori, prodotto, prodotti, servizio, servizi, azienda, impresa, concetto, idea, proposta, obiettivo, messaggio, brief, briefing, progetto, foto, fotografia, immagine, immagini, riferimento, riferimenti, testo, titolo, slogan, piano, sfondo, colore, colori, luce, tono, toni, clima, atmosfera, stile, visivo, estetica, linguaggio, scena, scene, spazio, ambiente, ambienti, posa, applicazione, app, conto, digitale, online, instagram, facebook, tiktok, youtube, linkedin, fiducia, cura, qualita, innovazione, tecnologia, moderno, moderna, contemporaneo, tradizionale, autentico, naturale, naturali, semplice, stagione, collezione, linea, edizione, speciale, adulto, adulti, giovane, giovani, artigianale, professionale, forte, forti, alto, alta, basso, bassa, serio, seria, mostrare, trasmettere, sentimento, emozione, vita, mondo, dentro, fuori, vicino, lontano, troppo, ancora, sempre, adesso, oggi, casa editrice, scuola, stazione",
};
