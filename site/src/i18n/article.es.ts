import type { Text } from "./article.ts";

export const es: Text = {
  skip: "Ir a la herramienta",
  languages: "Idiomas",
  code: "Código",
  footer:
    "Proyecto propio de Vitor Guedes. Construido con agentes de IA; la regla de negocio, la decisión de producto y la validación son mías.",
  portfolio: "Portafolio",
  copyright: "© 2026 Vitor Guedes. Todos los derechos reservados.",
  problem: {
    title: "El briefing sale en palabras y vuelve en imagen",
    body: [
      "Trabajo en estrategia de marca, atención al cliente y planificación. La dirección creativa llegaba al diseño solo por escrito: acogedor, moderno, con energía. Cada persona imaginaba una foto, y la diferencia solo aparecía cuando la pieza volvía terminada.",
      "En una encuesta a más de 1.700 profesionales de más de 70 países, el 80% de la gente de marketing dijo que escribe buenos briefings. En las agencias creativas, el 10% estuvo de acuerdo.",
      "Hice crIAtiva para que esta conversación ocurra antes del diseño, con fotos sobre la mesa en lugar de adjetivos. Sirve a quien escribe el pedido y a quien diseña la pieza.",
    ],
    source: "BetterBriefs Project, publicado por el IPA en 2021",
    ask: "Las cuatro fotos encajan con la misma palabra. ¿Cuál imaginaste?",
    words: ["energía", "calma", "natural"],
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
    scene: [
      "{all} fotos, más cerca cuanto más se parecen",
      "La línea roja es lo que pide el briefing en luz, color y espacio libre",
      "{vetoed} fotos eliminadas",
      "Cada columna es un rango de nota, de la peor a la mejor",
      "{sheet} fotos en la hoja",
      "{marks} marcas, {changed} fotos cambiadas",
      "Las dos fotos de la pregunta",
    ],
    who: "Quién hace qué",
    roles: [
      [
        "Modelos de IA, una vez, antes de que existiera el sitio",
        "SigLIP 2, de Google, conectó palabras y fotos. Un modelo con visión describió cada foto y qué aprovechar de ella.",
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
      finding:
        "El asunto es el punto débil: de cada diez asuntos que señala, unos tres no estaban en la respuesta correcta.",
      rows: { axes: "Clima", avoid: "Qué evitar", subjects: "Asunto" },
      precision: "De lo que señaló, cuánto era correcto",
      recall: "De lo que había para señalar, cuánto encontró",
    },
    order: {
      title: "¿Las primeras fotos son las correctas?",
      text: "En {briefs} briefings, junté las fotos elegidas por cada variante, las mezclé, y cada una recibió una nota de 0 a 3 sin indicación de su origen. Son {judged} juicios.",
      finding:
        "La regla completa pone {full} fotos adecuadas entre las seis primeras, y la búsqueda por palabra, {words}. La mitad de la hoja todavía necesita ojo humano. Quitar el veto no cambió esta cuenta en {briefs} briefings.",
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
      title: "¿Las marcas mejoran la hoja?",
      text: "Simulé {people} directores de arte con un gusto que la herramienta no conoce. Con cada marca, conté cuántas de las 24 fotos de la hoja estaban entre las 24 preferidas de cada uno.",
      finding:
        "Marcar casi no ayudó: la hoja pasó de {start} a {end} fotos correctas. El briefing ya resuelve la mayor parte, y ajustar los pesos con otros briefings no mejoró el resultado. Es la parte de la regla que yo reharía primero.",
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
      "En tus fotos y en las de Openverse mide luz, contraste, color y espacio, pero no reconoce la escena. El asunto viene de lo que alguien escribió sobre la foto.",
      "La lectura con un modelo y la búsqueda en Unsplash y Pexels están escritas y apagadas. Solo funcionaron en pruebas con respuestas simuladas, porque exigen servidor y claves.",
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
      ["Estado", "Prototipo en funcionamiento, sin uso por un equipo"],
      ["Período", "2026"],
      ["Papel", "Producto, regla de decisión, contenido y validación"],
      ["Stack", "TypeScript, React, Astro, three.js, Python, SigLIP 2"],
      ["Datos", "Briefings ficticios y {n} fotos reales con licencia libre"],
      ["Pruebas", "{tests} automáticas, en cada cambio"],
    ],
  },
};
