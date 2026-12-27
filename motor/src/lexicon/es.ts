import type { Lexicon } from "./format.ts";

export const es: Lexicon = {
  axes: {
    light: [
      "oscur*, sombri*, noche!, noches!, nocturn*, madrugada!, penumbra, poca luz, luz baja, fondo negro, fondo oscuro, misterios*, anochecer!, luz de escenario!, luz de vela!, luz de velas!, neon!, ~intimista, ~dramatic*",
      "clar*, luminos*, iluminad*, solead*, sol!, solar, luz natural, luz del dia, luz de la manana, mediodia, luz de mediodia, manana!, mananas!, amanecer!, brillante*, fondo blanco, radiante*, cielo abierto!, ~verano!, ~blanco, ~blanca",
    ],
    contrast: [
      "suave*, delicad*, difus*, niebla!, neblina!, bruma!, nublad*, luz suave, luz difusa, tonos pastel, pastel, etere*, sutil*, bajo contraste, ~tranquil*",
      "luz dura, luz fuerte, sol fuerte, contrast*, dramatic*, impactante*, alto contraste, sombra dura, sombras duras, sombra marcada, sombras marcadas, luz cruda, contraluz!, silueta*!, intens*, flash, ~fuerte, ~fuertes, ~grafic*, ~blanco y negro, ~tens*, ~atrevid*",
    ],
    temperature: [
      "frio, fria, frios, frias, gelid*, helador*, invierno!, nieve!, azulad*, tonos frios, luz fria, congelad*, glacial, ~azul, ~azules, ~metalic*",
      "calido, calida, calidos, calidas, calidez, caliente*, calor, calurosa, caluroso, acogedor*, afectuos*, dorad*, atardecer!, puesta de sol!, hora dorada, fuego!, chimenea!, tropical, tonos tierra, terros*, ~verano!, ~solead*, ~otono!, ~naranja, ~amarill*",
    ],
    color: [
      "neutr*, sobri*, discret*, blanco y negro, monocrom*, minimalis*, pocos colores, poco color, colores neutros, tonos neutros, desaturad*, apagad*, contenid*, tonos pastel, gris, grises, beige, auster*, ~clean, ~seri*, ~elegante, ~elegantes, ~sofisticad*",
      "colorid*, mucho color, muchos colores, vibrante*, color vivo, colores vivos, vivo, viva, vivos, vivas, satur*, colores fuertes, colores intensos, pop, psicodelic*, alegre*, festiv*, tropical, bloques de color, ludic*, carnaval!, ~neon!, ~divertid*, ~juvenil, ~joven, ~jovenes",
    ],
    air: [
      "llen*, abarrotad*, denso, densa, desorden*, caotic*, caos, multitud!, multitudes!, maximalis*, apretad*, ~ruidos*, ~exagerad*",
      "minimalis*, limpi*, vaci*, espacio vacio, espacio libre, espacio para texto, espacio para el texto, espacio en blanco, espacio negativo, mucho espacio, aire, fondo liso, fondo neutro, fondo limpio, amplio, amplia, amplitud, inmens*, cielo limpio!, cielo despejado!, ~simple, ~sencill*, ~silencio",
    ],
    people: [
      "bodegon, naturaleza muerta, solo el producto, objeto solo, ~paisaje!, ~paisajes!, ~desierto!",
      "gente, persona*, human*, retrato*, rostro*, cara, caras, equipo*, multitud!, multitudes!, amigo*, amiga*, familia*!, pareja!, cuerpo*!, trabajador*!, atleta*!, bailarin*!, ancian*!, ~manos!, ~mano!, ~baile!, ~jovenes",
    ],
    motion: [
      "calm*, seren*, paus*, sin prisa, quieto, quieta, quietud, silenci*, estatic*, inmovil, tranquil*, contemplativ*, descans*, repos*, medita*, lent*, despacio, paz, relaj*, introspectiv*",
      "movimiento, en movimiento, veloc*, carrera!, carreras!, correr!, corriendo!, energia, energetic*, dinamic*, accion, agil*, rapid*, salto!, saltos!, saltar, saltando!, bailar!, baile!, agitad*, adrenalin*, acelerad*, estelas de luz!, ~ritmo, ~flujo, ~entrena*, ~deport*!, ~caminando!",
    ],
    distance: [
      "detalle, detalles, primer plano, primerisimo plano, de cerca, plano cerrado, textura*!, macro, manos!, mano!, minucios*, intimista, intimo, intima, ~cercan*, ~tela!, ~piel!",
      "paisaje!, paisajes!, panoram*, plano abierto, plano general, vista aerea!, aere*, horizonte!, de lejos, desde lejos, vista amplia, inmens*, cielo abierto!, grandios*, infinit*, ~amplio, ~amplia, ~montana*!, ~sierra!, ~carretera*!",
    ],
  },
  formats: {
    post: "post, posts, feed, instagram, publicacion",
    carousel: "carrusel, carruseles",
    video: "video, videos, reel, reels, story, stories, historia, historias, tiktok, vertical, pelicula",
    ooh: "ooh, valla, vallas, valla exterior, marquesina, publicidad exterior",
    site: "web, sitio, sitio web, pagina, landing, hero",
    packaging: "envase, envases, packaging, etiqueta, etiquetas, embalaje",
    identity: "identidad, identidad visual, logotipo",
    event: "evento, eventos, escenografia, backdrop",
  },
  negation:
    "sin, no, nada de, nada, ni, nunca, jamas, evitar, evita, evitando, huir de, lejos de, en vez de, en lugar de, menos",
  notNegation:
    "sin perder, sin renunciar a, sin dejar de, no solo, no solamente, nada menos que, sin miedo a, sin prisa",
  listNegation: "evitar, evita, evitando, huir de",
  contrast: "pero, sino, aunque, quiero, queremos, prefiero, preferimos",
  and: "y, e, o, u, ni",
  restart: "con, quiero, queremos, mucho, mucha, bastante",
  more: "muy, mucho, mucha, muchos, muchas, bien, bastante, super, sumamente, total*",
  less: "un poco, ligeramente, levemente, casi, un toque de",
  people: "gente, persona, personas, nadie, modelo, modelos",
  ignore:
    "a, el, la, los, las, un, una, unos, unas, de, del, al, en, por, para, con, que, se, si, o, u, y, e, yo, tu, el, ella, ellos, ellas, nosotros, su, sus, mi, mis, este, esta, estos, estas, ese, esa, eso, esto, aqui, alli, ya, mas, menos, muy, mucho, mucha, muchos, muchas, tan, solo, hasta, sobre, entre, despues, antes, durante, cuando, donde, como, porque, quien, cual, cada, otro, otra, otros, otras, todo, toda, todos, todas, mismo, misma, ser, estar, tener, ir, hacer, dar, poder, dejar, usar, quiero, queremos, necesita, necesitamos, parecer, parece, parezca, sensacion, tipo, cosa, cosas, vez, dia, ano, anos, anual, semana, hora, parte, lado, medio, fin, inicio, nuevo, nueva, nuevos, nuevas, primer, primero, primera, primeros, segundo, tercero, grande, pequeno, pequena, bueno, buena, mejor, real, reales, verdad, verdadero, campana, campanas, lanzamiento, pieza, piezas, post, feed, carrusel, historia, historias, reels, video, valla, exterior, ooh, banner, cartel, anuncio, anuncios, web, sitio, landing, pagina, envase, etiqueta, identidad, logo, marca, marcas, cliente, clientes, publico, consumidor, consumidores, persona, producto, productos, servicio, servicios, empresa, negocio, concepto, idea, propuesta, objetivo, mensaje, briefing, proyecto, foto, fotos, fotografia, imagen, imagenes, referencia, referencias, texto, titulo, titular, eslogan, plano, fondo, color, colores, luz, tono, tonos, clima, atmosfera, estilo, visual, estetica, lenguaje, escena, escenas, espacio, ambiente, ambientes, pose, posando, aplicacion, app, cuenta, digital, online, instagram, facebook, tiktok, youtube, linkedin, confianza, cuidado, calidad, innovacion, tecnologia, moderno, moderna, contemporaneo, tradicional, autentico, natural, naturales, simple, sencillo, temporada, coleccion, linea, edicion, especial, adulto, adultos, joven, jovenes, artesanal, profesional, profesionales, fuerte, fuertes, alto, alta, bajo, baja, serio, seria, mostrar, transmitir, sentimiento, emocion, vida, mundo, dentro, fuera, cerca, lejos, demasiado, todavia, siempre, ahora, hoy, electrica, electrico, urbana, urbano, barrio, estudio",
};
