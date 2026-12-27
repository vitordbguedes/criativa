import type { Lexicon } from "./format.ts";

export const pt: Lexicon = {
  axes: {
    light: [
      "escur*, sombri*, noite!, noites!, noturn*, madrugada!, penumbra, breu, luz baixa, baixa luz, meia luz, fundo preto, fundo escuro, misterios*, anoitec*, luz de palco!, luz de vela!, neon!, ~intimista, ~dramatic*, ~abajur!",
      "clar*, luminos*, iluminad*, ensolarad*, sol!, solar, luz natural, luz do dia, luz da manha, meio dia, manha!, manhas!, amanhecer!, durante o dia, de dia, arejad*, brilhant*, fundo branco, radiante, ceu aberto!, ~leve, ~verao!, ~branco, ~branca",
    ],
    contrast: [
      "suave*, delicad*, difus*, maci*, neblina!, nevoa!, bruma!, nublad*, luz suave, luz difusa, luz filtrada, tons pastel, pastel, etere*, sutil*, baixo contraste, ~tranquil*",
      "luz dura, luz forte, sol forte, contrast*, dramatic*, marcante*, impactante*, alto contraste, contraste alto, sombra dura, sombras duras, sombra marcada, sombras marcadas, luz crua, contraluz!, silhueta*!, intens*, flash, ~forte, ~fortes, ~grafic*, ~preto e branco, ~tens*, ~ousad*",
    ],
    temperature: [
      "frio, fria, frios, frias, gelid*, inverno!, neve!, azulad*, tons frios, luz fria, congelad*, glacial, ~azul, ~azuis, ~metalic*, ~gelad*",
      "quente, quentes, calor, caloros*, acolhed*, aconcheg*, afetuos*, afetiv*, dourad*, por do sol!, fim de tarde!, entardecer!, hora dourada, luz de vela, luz de abajur, fogo!, lareira!, tropical, calid*, terros*, ~verao!, ~ensolarad*, ~outono!, ~laranja, ~amarel*",
    ],
    color: [
      "neutr*, sobri*, discret*, preto e branco, monocrom*, minimalis*, poucas cores, pouca cor, cores neutras, tons neutros, dessaturad*, apagad*, contid*, tons terrosos, tons pastel, cinza, cinzas, bege, austero, austera, ~clean, ~serio, ~seria, ~elegant*, ~sofistic*",
      "colorid*, muita cor, muitas cores, vibrant*, cor viva, cores vivas, vivo, viva, vivos, vivas, satur*, cores fortes, cor forte, pop, psicodel*, alegr*, festiv*, tropical, blocos de cor, bloco de cor, ludic*, carnaval!, ~neon!, ~divertid*, ~jovem, ~jovens, ~brincalh*",
    ],
    air: [
      "chei*, lotad*, denso, densa, bagunc*, caotic*, caos, abarrotad*, multidao!, multidoes!, maximalis*, apertad*, muita informacao, ~exager*, ~barulhent*",
      "minimalis*, clean, limp*, vazi*, espaco vazio, espaco livre, espaco para texto, espaco para o texto, espaco em branco, espaco negativo, muito espaco, bastante espaco, respiro, arejad*, fundo liso, fundo neutro, fundo limpo, amplo, ampla, amplitude, imensid*, ceu limpo!, ~simples, ~silencio",
    ],
    people: [
      "natureza morta, so o produto, objeto sozinho, ~paisagem!, ~paisagens!, ~desert*!",
      "gente, pessoa*, human*, retrato*, rosto*, equipe*, multidao!, multidoes!, amigo*, amiga*, familia*!, casal!, corpo*!, turma, idos*!, trabalhador*!, atleta*!, bailarin*!, torcida!, ~maos!, ~mao!, ~danca*!, ~jovens",
    ],
    motion: [
      "calm*, seren*, paus*, sem pressa, parad*, quiet*, silenc*, estatic*, imovel, tranquil*, contemplativ*, descans*, repous*, medita*, lent*, devagar, paz, relax*, introspectiv*",
      "movimento, em movimento, veloc*, corrida!, corridas!, correr!, correndo!, energia, energetic*, dinamic*, acao, agil*, rapid*, salto!, saltos!, pular, pulando!, saltar, danca*!, agit*, adrenalin*, acelerad*, eletriz*, rastro de luz!, rastros de luz!, ~ritmo, ~fluxo, ~treina*, ~treino*, ~esport*!, ~vibr*",
    ],
    distance: [
      "detalhe, detalhes, close, close up, de perto, primeiro plano, plano fechado, plano detalhe, textur*!, macro, maos!, mao!, minucia*, intimista, intimo, intima, ~proxim*, ~tecido!, ~pele!",
      "paisagem!, paisagens!, panoram*, plano aberto, vista aerea!, aere*, horizonte!, de longe, vista ampla, imensid*, ceu aberto!, grandios*, infinit*, ~amplo, ~ampla, ~montanha*!, ~serra!, ~estrada*!, ~skyline!",
    ],
  },
  formats: {
    post: "post, posts, feed, instagram",
    carousel: "carrossel, carrosseis",
    video: "video, videos, reels, story, stories, tiktok, filme, vertical",
    ooh: "ooh, outdoor, outdoors, busdoor, painel, empena, midia externa",
    site: "site, landing page, landing, pagina, hero",
    packaging: "embalagem, embalagens, rotulo, rotulos",
    identity: "identidade, identidade visual, logotipo",
    event: "evento, eventos, palestra, cenografia, backdrop",
  },
  negation:
    "sem, nada de, nada, nao, nem, nunca, jamais, evitar, evite, evitando, fugir de, foge de, fuja de, longe de, em vez de, ao inves de, menos",
  notNegation:
    "sem perder, sem abrir mao de, sem deixar de, nao so, nao apenas, nao somente, nada menos que, sem medo de, sem pressa",
  listNegation: "evitar, evite, evitando, fugir de, fuja de",
  contrast: "mas, porem, e sim, so que, apenas, quero, queremos, prefiro, preferimos",
  and: "e, ou, nem",
  restart: "com, quero, queremos, muito, muita, bastante",
  more: "muito, muita, muitos, muitas, bem, bastante, super, extremamente, bastantes, total*",
  less: "um pouco, levemente, ligeiramente, meio, discretamente, quase",
  people: "gente, pessoa, pessoas, ninguem, modelo, modelos",
  ignore:
    "a, o, as, os, um, uma, uns, umas, de, do, da, dos, das, em, no, na, nos, nas, num, numa, por, pelo, pela, para, pra, com, que, se, ou, e, eu, ele, ela, eles, elas, nos, voce, voces, meu, minha, seu, sua, seus, suas, este, esta, esse, essa, isso, isto, aquele, aquela, aqui, ali, la, ja, mais, menos, muito, muita, tao, so, ate, sobre, entre, depois, antes, durante, quando, onde, como, porque, quem, qual, quais, todo, toda, todos, todas, cada, outro, outra, outros, outras, mesmo, mesma, ser, estar, ter, ir, fazer, dar, poder, quero, queremos, precisa, precisamos, passar, parecer, parece, pareca, cara, jeito, tipo, coisa, coisas, vez, dia, ano, anos, anual, semana, hora, parte, lado, meio, fim, inicio, acima, abaixo, novo, nova, novos, novas, primeiro, primeira, primeiros, segundo, terceiro, grande, pequeno, pequena, bom, boa, melhor, real, reais, verdade, verdadeiro, campanha, campanhas, lancamento, peca, pecas, post, posts, feed, carrossel, story, stories, reels, video, outdoor, ooh, busdoor, banner, cartaz, anuncio, anuncios, site, landing, pagina, embalagem, identidade, logo, marca, marcas, cliente, clientes, publico, consumidor, consumidores, persona, produto, produtos, servico, servicos, empresa, negocio, conceito, ideia, proposta, objetivo, mensagem, briefing, projeto, foto, fotos, fotografia, imagem, imagens, referencia, referencias, texto, titulo, chamada, slogan, legenda, plano, fundo, cor, cores, luz, tom, tons, clima, atmosfera, estilo, visual, estetica, linguagem, cena, cenas, espaco, ambiente, ambientes, pose, posando, posado, aplicativo, app, conta, digital, online, instagram, facebook, tiktok, youtube, linkedin, whatsapp, confianca, cuidado, qualidade, inovacao, tecnologia, tecnologico, moderno, moderna, contemporaneo, tradicional, autentico, natural, naturais, simples, temporada, colecao, linha, edicao, especial, adulto, adultos, jovem, jovens, brasileiro, brasileira, brasil, artesanal, profissional, profissionais, forte, fortes, alto, alta, altos, baixo, baixa, serio, seria, mostrar, lembrar, transmitir, sensacao, sentimento, emocao, vida, mundo, dentro, fora, perto, longe, demais, ainda, sempre, agora, hoje, sao, foi, era, tem, vai, treina",
};
