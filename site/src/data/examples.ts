import type { Format, Lang } from "@criativa/motor";

/** Briefings fictícios. Nenhum vem de cliente. */
export interface Example {
  id: string;
  name: string;
  brief: string;
  format: Format | null;
}

type Row = [id: string, format: Format | null, texts: Record<Lang, [name: string, brief: string]>];

const ROWS: Row[] = [
  [
    "noite",
    "ooh",
    {
      pt: [
        "Tênis à noite",
        "Lançamento de um tênis de corrida para quem treina à noite, depois do trabalho. Cidade vazia, energia e velocidade. Luz dura, poucas cores. Sem academia e sem atleta profissional.",
      ],
      en: [
        "Night runners",
        "Launch of a running shoe for people who train at night, after work. Empty city, energy and speed. Hard light, few colours. No gym and no professional athlete.",
      ],
      es: [
        "Correr de noche",
        "Lanzamiento de una zapatilla de correr para quien entrena de noche, después del trabajo. Ciudad vacía, energía y velocidad. Luz dura, pocos colores. Sin gimnasio y sin atleta profesional.",
      ],
      it: [
        "Corsa di notte",
        "Lancio di una scarpa da corsa per chi si allena di notte, dopo il lavoro. Città vuota, energia e velocità. Luce dura, pochi colori. Senza palestra e senza atleta professionista.",
      ],
      fr: [
        "Courir la nuit",
        "Lancement d'une chaussure de course pour ceux qui s'entraînent la nuit, après le travail. Ville vide, énergie et vitesse. Lumière dure, peu de couleurs. Sans salle de sport et sans athlète professionnel.",
      ],
    },
  ],
  [
    "oficio",
    "site",
    {
      pt: [
        "Conta para autônomos",
        "Conta digital para quem trabalha por conta própria: o padeiro, a costureira, o mecânico. Mãos em primeiro plano, luz quente, oficina de verdade. Sem terno, sem aperto de mão, sem escritório.",
      ],
      en: [
        "Account for makers",
        "Digital account for people who work for themselves: the baker, the tailor, the mechanic. Hands up close, warm light, a real workshop. No suits, no handshakes, no office.",
      ],
      es: [
        "Cuenta para autónomos",
        "Cuenta digital para quien trabaja por su cuenta: el panadero, la costurera, el mecánico. Manos en primer plano, luz cálida, un taller de verdad. Sin traje, sin apretón de manos, sin oficina.",
      ],
      it: [
        "Conto per autonomi",
        "Conto digitale per chi lavora in proprio: il panettiere, la sarta, il meccanico. Mani in primo piano, luce calda, un'officina vera. Senza abito elegante, senza stretta di mano, senza ufficio.",
      ],
      fr: [
        "Compte pour artisans",
        "Compte en ligne pour ceux qui travaillent à leur compte : le boulanger, la couturière, le mécanicien. Mains en gros plan, lumière chaude, un vrai atelier. Pas de costume, pas de poignée de main, pas de bureau.",
      ],
    },
  ],
  [
    "serra",
    "site",
    {
      pt: [
        "Hotel na serra",
        "Hotel pequeno na serra, temporada de inverno. Silêncio, neblina entre as árvores, tons frios e bastante espaço vazio para o texto. Sem pessoas.",
      ],
      en: [
        "Mountain hotel",
        "Small hotel in the mountains, winter season. Silence, fog between the trees, cool tones and plenty of empty space for text. No people.",
      ],
      es: [
        "Hotel en la sierra",
        "Hotel pequeño en la sierra, temporada de invierno. Silencio, niebla entre los árboles, tonos fríos y bastante espacio vacío para el texto. Sin personas.",
      ],
      it: [
        "Hotel in montagna",
        "Piccolo hotel in montagna, stagione invernale. Silenzio, nebbia tra gli alberi, toni freddi e molto spazio vuoto per il testo. Senza persone.",
      ],
      fr: [
        "Hôtel de montagne",
        "Petit hôtel à la montagne, saison d'hiver. Silence, brume entre les arbres, tons froids et beaucoup d'espace vide pour le texte. Sans personne.",
      ],
    },
  ],
  [
    "verao",
    "carousel",
    {
      pt: [
        "Café gelado",
        "Café gelado para o verão, público jovem. Muita cor, sol forte, praia e fim de semana. Divertido, nada escuro. Sem xícara de café fumegante.",
      ],
      en: [
        "Iced coffee",
        "Iced coffee for the summer, young audience. Lots of colour, strong sun, beach and weekend. Fun, nothing dark. No steaming coffee cups.",
      ],
      es: [
        "Café helado",
        "Café helado para el verano, público joven. Mucho color, sol fuerte, playa y fin de semana. Divertido, nada oscuro. Sin taza de café humeante.",
      ],
      it: [
        "Caffè freddo",
        "Caffè freddo per l'estate, pubblico giovane. Molto colore, sole forte, spiaggia e fine settimana. Divertente, niente di scuro. Senza tazza di caffè fumante.",
      ],
      fr: [
        "Café glacé",
        "Café glacé pour l'été, public jeune. Beaucoup de couleur, plein soleil, plage et week-end. Amusant, rien de sombre. Sans tasse de café fumante.",
      ],
    },
  ],
  [
    "cuidado",
    "post",
    {
      pt: [
        "Fisioterapia",
        "Clínica de fisioterapia para adultos acima de 50 anos. Cuidado e confiança, luz suave, corpo em movimento, alongamento. Sem parecer hospital. Nada de jaleco nem de aparelho médico.",
      ],
      en: [
        "Physiotherapy",
        "Physiotherapy clinic for adults over 50. Care and trust, soft light, body in motion, stretching. Without looking like a hospital. No lab coat, no medical equipment.",
      ],
      es: [
        "Fisioterapia",
        "Clínica de fisioterapia para adultos de más de 50 años. Cuidado y confianza, luz suave, cuerpo en movimiento, estiramiento. Sin parecer hospital. Nada de bata blanca ni de aparato médico.",
      ],
      it: [
        "Fisioterapia",
        "Centro di fisioterapia per adulti sopra i 50 anni. Cura e fiducia, luce morbida, corpo in movimento, stretching. Senza sembrare un ospedale. Niente camice bianco né apparecchio medico.",
      ],
      fr: [
        "Kinésithérapie",
        "Cabinet de kinésithérapie pour adultes de plus de 50 ans. Soin et confiance, lumière douce, corps en mouvement, étirement. Sans ressembler à un hôpital. Pas de blouse blanche ni d'appareil médical.",
      ],
    },
  ],
];

export function examplesFor(lang: Lang): Example[] {
  return ROWS.map(([id, format, texts]) => ({ id, format, name: texts[lang][0], brief: texts[lang][1] }));
}
