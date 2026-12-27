import type { Lexicon } from "./format.ts";

export const fr: Lexicon = {
  axes: {
    light: [
      "sombre*, obscur*, nuit!, nuits!, nocturne*, minuit!, penombre, peu de lumiere, lumiere basse, fond noir, fond sombre, mysterieu*, crepuscule!, lumiere de scene!, lumieres de scene!, bougie!, neon!, neons!, ~intimiste, ~dramatique*",
      "clair, claire, clairs, claires, clarte, lumineu*, ensoleill*, soleil!, plein soleil!, solaire, lumiere naturelle, lumiere du jour, lumiere du matin, midi, matin!, matins!, aube!, brillant*, fond blanc, radieu*, ciel ouvert!, ~ete!, ~blanc, ~blanche",
    ],
    contrast: [
      "doux, douce, douces, douceur, delicat*, diffus*, brume!, brumeu*, brouillard!, nuageu*, lumiere douce, lumiere diffuse, tons pastel, pastel, ethere*, subtil*, faible contraste, tamise*, ~tranquill*",
      "lumiere dure, lumiere forte, lumiere crue, contraste*, contraste fort, fort contraste, dramatique*, percutant*, ombre dure, ombres dures, ombres marquees, contre jour!, contrejour!, silhouette*!, intens*, flash, ~fort, ~forte, ~graphique*, ~noir et blanc, ~tendu*, ~audacieu*",
    ],
    temperature: [
      "froid, froide, froids, froides, glacial*, glace*, hiver!, hivernal*, neige!, bleute*, tons froids, lumiere froide, gele*, ~bleu, ~bleue, ~bleus, ~metallique*",
      "chaud, chaude, chauds, chaudes, chaleur, chaleureu*, accueillant*, affectueu*, dore*, coucher de soleil!, heure doree, feu!, cheminee!, tropical*, tons terre, terreu*, cosy, ~ete!, ~ensoleill*, ~automne!, ~orange, ~jaune",
    ],
    color: [
      "neutre*, sobre*, discret*, noir et blanc, monochrom*, minimal*, peu de couleurs, peu de couleur, couleurs neutres, tons neutres, desature*, eteint*, contenu*, retenue, tons pastel, gris, grise, beige, austere*, ~clean, ~serieu*, ~elegant*, ~sophistique*",
      "colore*, beaucoup de couleur, beaucoup de couleurs, vibrant*, couleurs vives, couleur vive, vif, vive, vifs, vives, satur*, couleurs fortes, pop, psychedeli*, joyeu*, festi*, tropical*, aplats de couleur, ludique*, carnaval!, ~neon!, ~amusant*, ~jeune, ~jeunes",
    ],
    air: [
      "plein de monde, bonde*, dense*, desordre, desordonn*, chaotique*, chaos, foule!, foules!, maximalis*, serre*, charge*, ~bruyant*",
      "minimal*, epure*, vide, vides, espace vide, grand espace, espace libre, espace pour le texte, espace pour du texte, espace blanc, espace negatif, beaucoup d espace, beaucoup d air, respiration, aere*, fond uni, fond neutre, fond simple, ample, vaste*, immens*, ciel degage!, ~simple, ~silence",
    ],
    people: [
      "nature morte, seulement le produit, objet seul, ~paysage!, ~paysages!, ~desert!",
      "gens, personne, personnes, humain*, portrait*, visage*, equipe*, foule!, foules!, ami, amis, amie, amies, famille*!, couple!, corps!, travailleur*!, athlete*!, danseu*!, personnes agees!, commercant*!, ~mains!, ~main!, ~danse!, ~jeunes",
    ],
    motion: [
      "calme*, serein*, pause, sans hate, immobile*, silenc*, statique*, tranquill*, contemplati*, repos*, medita*, lent*, doucement, paix, detente, introspecti*, paisible*",
      "mouvement, en mouvement, vitesse, course!, courses!, courir!, courant, energie, energique*, dynami*, action, agile*, rapide*, saut!, sauts!, sauter, danse!, danser!, agite*, adrenaline, frenetique*, trainees lumineuses!, trainees de lumiere!, flou de bouge, ~rythme, ~flux, ~entrain*, ~sport*!",
    ],
    distance: [
      "detail, details, gros plan, tres gros plan, de pres, plan serre, textur*!, macro, mains!, main!, minutieu*, intimiste, intime, ~proche*, ~tissu!, ~peau!",
      "paysage!, paysages!, panoram*, plan large, grand angle, vue aerienne!, aerien*, horizon!, de loin, vue large, immens*, vaste*, ciel ouvert!, grandiose*, infini*, ~ample, ~montagne*!, ~route*!",
    ],
  },
  formats: {
    post: "post, posts, feed, instagram, publication",
    carousel: "carrousel, carrousels",
    video: "video, videos, reel, reels, story, stories, tiktok, vertical, film",
    ooh: "ooh, affiche, affiches, affichage, panneau, abribus",
    site: "site, site web, page, landing, hero",
    packaging: "emballage, emballages, packaging, etiquette, etiquettes",
    identity: "identite, identite visuelle, logotype",
    event: "evenement, evenements, scenographie, fond de scene",
  },
  negation:
    "sans, pas de, pas d, pas, ne, ni, jamais, rien de, rien, aucun, aucune, eviter, evitez, evitant, loin de, au lieu de, plutot que, moins",
  notNegation:
    "sans perdre, sans renoncer a, pas seulement, pas uniquement, non seulement, rien de moins que, sans hate, sans peur de",
  listNegation: "eviter, evitez, evitant",
  contrast: "mais, cependant, je veux, nous voulons, on veut, plutot",
  and: "et, ou, ni",
  restart: "avec, je, nous, on, beaucoup",
  more: "tres, vraiment, super, extremement, beaucoup, bien, total*",
  less: "un peu, legerement, presque, une touche de",
  people: "gens, personne, personnes, modele, modeles, humain, humains",
  ignore:
    "a, le, la, les, l, un, une, des, de, du, d, au, aux, en, dans, sur, sous, par, pour, avec, que, qu, qui, se, s, si, ou, et, je, tu, il, elle, on, nous, vous, ils, elles, mon, ma, mes, son, sa, ses, notre, nos, votre, leur, leurs, ce, cet, cette, ces, cela, ca, ici, la, deja, plus, moins, tres, trop, si, seulement, jusque, entre, apres, avant, pendant, quand, comment, pourquoi, quel, quelle, chaque, autre, autres, tout, toute, tous, toutes, meme, etre, avoir, faire, aller, donner, pouvoir, vouloir, veux, voulons, veut, faut, doit, sembler, semble, ressembler, sensation, type, chose, choses, fois, jour, an, ans, annee, annees, annuel, semaine, heure, partie, cote, milieu, fin, debut, nouveau, nouvelle, nouveaux, nouvelles, premier, premiere, premiers, deuxieme, troisieme, grand, grande, petit, petite, bon, bonne, meilleur, reel, reelle, reels, vrai, vraie, verite, campagne, campagnes, lancement, piece, pieces, post, feed, carrousel, story, stories, reels, video, affiche, ooh, banniere, annonce, annonces, site, landing, page, emballage, etiquette, identite, logo, marque, marques, client, clients, public, consommateur, consommateurs, produit, produits, service, services, entreprise, concept, idee, proposition, objectif, message, brief, briefing, projet, photo, photos, photographie, image, images, reference, references, texte, titre, slogan, legende, plan, fond, couleur, couleurs, lumiere, ton, tons, climat, atmosphere, ambiance, style, visuel, esthetique, langage, scene, scenes, espace, environnement, pose, prise, application, appli, compte, numerique, digital, ligne, instagram, facebook, tiktok, youtube, linkedin, confiance, soin, qualite, innovation, technologie, moderne, contemporain, traditionnel, authentique, naturel, naturelle, naturelles, simple, saison, collection, edition, special, adulte, adultes, jeune, jeunes, artisanal, professionnel, fort, forte, haut, haute, bas, basse, serieux, serieuse, montrer, transmettre, sentiment, emotion, vie, monde, dedans, dehors, pres, loin, encore, toujours, maintenant, aujourd, hui, surtout, salle, debutants, debutant, heroique, cooperative",
};
