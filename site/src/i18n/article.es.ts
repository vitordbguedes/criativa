import type { Text } from "./article.ts";

export const es: Text = {
  skip: "Ir a la herramienta",
  languages: "Idiomas",
  code: "Código",
  footer:
    "Proyecto propio de Vitor Guedes. Construido con Claude Code; la regla de negocio, la decisión de producto y la validación son mías.",
  by: "de",
  portfolio: "Portafolio",
  copyright: "© 2026 Vitor Guedes · crIAtiva, proyecto de autoría propia. Todos los derechos reservados.",
  pending: "La colección interactiva de la herramienta se está publicando.",
  model: {
    label: "Briefing de ejemplo",
    caption:
      "Esta es la lectura que el motor de crIAtiva hace del briefing de ejemplo. Cada palabra subrayada cae en el eje que mueve, y el relieve sube donde las palabras coinciden, hasta el peso que el motor da al eje. La línea roja une los objetivos: es la dirección que seguirá la búsqueda. Solo entran los ejes de clima, porque el asunto y los vetos dependen de la colección. La forma de los montes es ilustrativa.",
    aria: "Maqueta de los ocho ejes de dirección de arte, con el relieve de la lectura del briefing de ejemplo.",
  },
  problem: {
    title: "El briefing sale en palabras y vuelve en imagen",
    body: [
      "Trabajo en estrategia de marca, atención al cliente y planificación en Camila. La dirección creativa llegaba al diseño solo por escrito: acogedor, moderno, con energía. Cada persona imaginaba una foto, y la diferencia solo aparecía cuando la pieza volvía terminada.",
      "En una encuesta a más de 1.700 profesionales de más de 70 países, el 80% de la gente de marketing dijo que escribe buenos briefings. En las agencias creativas, el 10% estuvo de acuerdo.",
      "Hice crIAtiva para que esta conversación ocurra antes del diseño, con fotos sobre la mesa en lugar de adjetivos. Sirve a quien escribe el pedido y a quien diseña la pieza.",
    ],
    source: "BetterBriefs Project, publicado por el IPA en 2021",
    ask: "Las cuatro fotos encajan con la misma palabra. ¿Cuál imaginaste?",
    words: ["acogedor", "energía", "simple"],
    answer: "Quien lee “{word}” en el pedido puede imaginar cualquiera de ellas. {diff}",
  },
  decide: {
    title: "Cómo decide",
    intro:
      "Leer, vetar, puntuar y explicar son reglas escritas en código, sin un modelo de IA de por medio. El mismo briefing da siempre la misma hoja de contactos, y se puede abrir la cuenta de cualquier foto.",
    steps: [
      [
        "Lee",
        "Un léxico de dirección de arte en cinco idiomas convierte el texto en ocho ejes, de la luz al plano. Entiende la negación: en “sin parecer un hospital”, hospital pasa a ser un veto. En “sin perder la delicadeza”, delicadeza es un pedido.",
      ],
      [
        "Elimina",
        "Lo que el briefing prohíbe sale antes de la puntuación. Si fuera un descuento, una foto de hospital con una luz perfecta todavía entraría en la hoja.",
      ],
      [
        "Puntúa",
        "El asunto vale el 50%, el clima el 40% y el formato el 10%. Luz, contraste, temperatura, color y espacio libre se miden en los píxeles de la foto.",
      ],
      ["Varía", "Entre dos fotos casi iguales, entra la mejor y después una que muestre otro camino."],
      [
        "Aprende",
        "Cada marca mueve el objetivo de los ejes. El eje en el que coinciden las fotos aprobadas gana peso, y el briefing nunca sale de la cuenta.",
      ],
      ["Pregunta", "Cuando las mejores fotos discrepan en algo que el briefing no dijo, muestra dos y pregunta."],
    ],
    who: "Quién hace qué",
    roles: [
      [
        "Modelos de IA, una vez, antes de que existiera el sitio",
        "SigLIP 2, de Google, conectó palabras y fotos. Claude describió cada foto y qué aprovechar de ella.",
      ],
      ["Regla en código, en cada briefing", "Leer, vetar, puntuar, variar, preguntar y armar la explicación."],
      ["Persona", "Escribir el pedido, marcar las fotos y aprobar la lámina."],
    ],
  },
  evidence: {
    title: "Lo que medí",
    intro:
      "Tres preguntas, cada una con una prueba que se ejecuta de nuevo con cada cambio en el código. Los números de abajo salen del archivo de resultados del repositorio.",
    reading: {
      title: "¿Entiende el briefing?",
      text: "Escribí {total} briefings con respuestas correctas en cinco idiomas antes de la primera línea del léxico y aparté {test} solo para la prueba final.",
      rows: { axes: "Clima", avoid: "Qué evitar", subjects: "Asunto" },
      precision: "De lo que señaló, cuánto era correcto",
      recall: "De lo que había para señalar, cuánto encontró",
    },
    order: {
      title: "¿Las primeras fotos son las correctas?",
      text: "En {briefs} briefings, junté las fotos elegidas por cada variante, las mezclé y le di a cada una una nota de 0 a 3 sin saber de dónde venía. Son {judged} juicios.",
      rows: {
        full: "crIAtiva completa",
        noVeto: "Sin el veto",
        subject: "Solo asunto",
        mood: "Solo clima",
        words: "Búsqueda por palabra, como en la primera versión",
        random: "Sorteo",
      },
      axis: "Fotos adecuadas entre las seis primeras",
    },
    learning: {
      title: "¿Cuántas marcas hasta acertar?",
      text: "Simulé {people} directores de arte con un gusto que la herramienta no conoce. Con cada marca, conté cuántas de las 24 fotos de la hoja estaban entre las 24 preferidas de cada uno.",
      axis: "marcas hechas",
      unit: "fotos correctas en la hoja, de 24",
    },
    honest:
      "Quien juzgó las fotos fue un modelo con visión, el mismo que ayudó a construir la herramienta, y los directores de arte son simulados. Esto muestra si la regla hace lo que promete. Si ayuda a un equipo de verdad, solo lo dirá un piloto.",
    more: "Método, datos y código de la evaluación",
  },
  limits: {
    title: "Límites",
    items: [
      "No medí el ahorro de tiempo. Menos retrabajo es la hipótesis, y el próximo paso dice cómo probarla.",
      "La colección es cerrada, con {n} fotos. Cuando falta una buena foto para una palabra, la herramienta avisa.",
      "Las fotos vienen de Open Images, y en un estudio de 2017 más del 32% de las que tenían un lugar conocido eran de Estados Unidos. Eso pesa en lo que muestra para “casa” o “ciudad”.",
      "No hay rostros identificables ni niños en la colección. Quien necesite un retrato quedará mal atendido.",
      "La regla no capta la ironía ni las referencias a una película, un director o una campaña.",
      "La búsqueda en bancos de imágenes está lista y probada, pero apagada. Depende de claves que todavía no registré.",
    ],
  },
  next: {
    title: "Próximo paso",
    body: "Un piloto de cuatro semanas con quien escribe y quien diseña: la mitad de las piezas sale con lámina y la otra mitad sin ella. Tres medidas deciden si vale la pena seguir.",
    measures: [
      "Rondas de ajuste por pieza",
      "Tiempo entre el briefing aprobado y la primera versión",
      "Nota de quien diseña para el material recibido, de 1 a 5",
    ],
  },
  record: {
    title: "Ficha del proyecto",
    rows: [
      ["Estado", "Prototipo público, con demostración completa"],
      ["Período", "2026"],
      ["Papel", "Producto, regla de decisión, contenido y validación"],
      ["Stack", "TypeScript, React, Astro, Cloudflare Workers, API de Claude, Python, SigLIP 2"],
      ["Datos", "Briefings ficticios y {n} fotos reales con licencia libre"],
      ["Pruebas", "{tests} automáticas, en cada cambio"],
    ],
  },
};
