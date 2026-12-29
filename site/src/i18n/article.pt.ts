import type { Text } from "./article.ts";

export const pt: Text = {
  skip: "Ir para a ferramenta",
  languages: "Idiomas",
  code: "Código",
  footer:
    "Projeto autoral de Vitor Guedes. Construído com agentes de IA; a regra de negócio, a decisão de produto e a validação são minhas.",
  portfolio: "Portfólio",
  copyright: "© 2026 Vitor Guedes. Todos os direitos reservados.",
  problem: {
    title: "O briefing sai em palavras e volta em imagem",
    body: [
      "Trabalho com marca, atendimento e planejamento. A direção criativa chegava ao design só por escrito: acolhedor, moderno, com energia. Cada pessoa imaginava uma foto, e a diferença só aparecia quando a peça voltava pronta.",
      "Numa pesquisa com mais de 1.700 profissionais em mais de 70 países, 80% das pessoas de marketing disseram escrever bons briefings. Nas agências criativas, 10% concordaram.",
      "Fiz a crIAtiva para essa conversa acontecer antes do layout, com fotos na mesa em vez de adjetivos. Ela serve a quem escreve o pedido e a quem desenha a peça.",
    ],
    source: "BetterBriefs Project, publicado pelo IPA em 2021",
    ask: "As quatro fotos passam pela mesma palavra. Qual delas você imaginou?",
    words: ["energia", "calma", "natural"],
    answer: "Quem lê “{word}” no pedido pode imaginar qualquer uma. {diff}",
  },
  decide: {
    title: "Como ela decide",
    intro:
      "Ler, vetar, dar nota e explicar é regra escrita em código, sem modelo de IA no meio. O mesmo briefing dá sempre a mesma folha, e dá para abrir a conta de qualquer foto.",
    steps: [
      [
        "Lê",
        "Um léxico de direção de arte em cinco idiomas transforma o texto em oito eixos, da luz ao plano. Ele entende negação: em “sem parecer hospital”, hospital vira veto. Em “sem perder a delicadeza”, delicadeza é pedido.",
      ],
      [
        "Elimina",
        "O que o briefing proíbe sai antes da nota. Se fosse desconto, uma foto de hospital com luz perfeita ainda entraria na folha.",
      ],
      [
        "Dá nota",
        "Assunto vale 50%, clima 40% e formato 10%. Luz, contraste, temperatura, cor e espaço livre são medidos nos pixels da foto.",
      ],
      ["Varia", "Entre duas fotos quase iguais, entra a melhor e depois uma que mostre outro caminho."],
      [
        "Aprende",
        "Cada marca move o alvo dos eixos. O eixo em que as fotos aprovadas concordam ganha peso, e o briefing nunca sai da conta.",
      ],
      ["Pergunta", "Quando as melhores fotos discordam em algo que o briefing não disse, ela mostra duas e pergunta."],
    ],
    scene: [
      "{all} fotos, perto umas das outras quando se parecem",
      "A linha vermelha é o que o briefing pede em luz, cor e espaço livre",
      "{vetoed} fotos eliminadas",
      "Cada coluna é uma faixa de nota, da pior para a melhor",
      "{sheet} fotos na folha",
      "{marks} marcas, {changed} fotos trocadas",
      "As duas fotos da pergunta",
    ],
    who: "Quem faz o quê",
    roles: [
      [
        "Modelos de IA, uma vez, antes de o site existir",
        "O SigLIP 2, do Google, ligou palavras e fotos. Um modelo com visão descreveu cada foto e o que aproveitar dela.",
      ],
      ["Regra em código, a cada briefing", "Ler, vetar, dar nota, variar, perguntar e montar a explicação."],
      ["Pessoa", "Escrever o pedido, marcar as fotos e aprovar a prancha."],
    ],
  },
  evidence: {
    title: "O que eu medi",
    intro:
      "Três perguntas, cada uma com um teste que roda de novo a cada mudança no código. Os números abaixo saem do arquivo de resultados do repositório.",
    reading: {
      title: "Ela entende o briefing?",
      text: "Escrevi {total} briefings com gabarito em cinco idiomas antes da primeira linha do léxico e separei {test} só para a prova final.",
      finding: "O assunto é o ponto fraco: de cada dez assuntos que ela aponta, cerca de três não estavam no gabarito.",
      rows: { axes: "Clima", avoid: "O que evitar", subjects: "Assunto" },
      precision: "Do que ela apontou, quanto estava certo",
      recall: "Do que havia para apontar, quanto ela achou",
    },
    order: {
      title: "As primeiras fotos são as certas?",
      text: "Em {briefs} briefings, juntei as fotos escolhidas por cada variante, embaralhei, e cada uma recebeu nota de 0 a 3 sem indicação de onde vinha. São {judged} julgamentos.",
      finding:
        "A regra completa põe {full} fotos adequadas entre as seis primeiras, e a busca por palavra, {words}. Metade da folha ainda precisa de olho humano. Tirar o veto não mudou essa conta em {briefs} briefings.",
      rows: {
        full: "crIAtiva completa",
        noVeto: "Sem o veto",
        subject: "Só assunto",
        mood: "Só clima",
        words: "Busca por palavra, como na primeira versão",
        random: "Sorteio",
      },
      axis: "Fotos adequadas entre as seis primeiras",
    },
    learning: {
      title: "As marcas melhoram a folha?",
      text: "Simulei {people} diretores de arte com um gosto que a ferramenta não conhece. A cada marca, contei quantas das 24 fotos da folha estavam entre as 24 preferidas de cada um.",
      finding:
        "Marcar quase não ajudou: a folha foi de {start} para {end} fotos certas. O briefing já resolve a maior parte, e ajustar os pesos em outros briefings não melhorou o resultado. É a parte da regra que eu refaria primeiro.",
      axis: "marcas feitas",
      unit: "fotos certas na folha, de 24",
    },
    honest:
      "Quem julgou as fotos foi um modelo com visão, o mesmo que ajudou a construir a ferramenta, e os diretores de arte são simulados. Isso mostra se a regra faz o que promete. Se ela ajuda uma equipe de verdade, só um piloto diz.",
    more: "Método, dados e código da avaliação",
  },
  limits: {
    title: "Limites",
    items: [
      "Não medi ganho de tempo. Menos retrabalho é a hipótese, e o próximo passo diz como testar.",
      "O acervo é fechado, com {n} fotos. Quando falta foto boa para uma palavra, a ferramenta avisa.",
      "As fotos vêm do Open Images, e num estudo de 2017 mais de 32% das que tinham lugar conhecido eram dos Estados Unidos. Isso pesa no que ela mostra para “casa” ou “cidade”.",
      "Não há rosto identificável nem criança no acervo. Quem precisa de retrato vai ser mal atendido.",
      "A regra não pega ironia nem referência a filme, diretor ou campanha.",
      "Nas suas fotos e nas do Openverse ela mede luz, contraste, cor e espaço, mas não reconhece a cena. O assunto vem do que alguém escreveu sobre a foto.",
      "A leitura por modelo e a busca em Unsplash e Pexels estão escritas e desligadas. Só rodaram em testes com respostas simuladas, porque exigem servidor e chaves.",
    ],
  },
  next: {
    title: "Próximo passo",
    body: "Um piloto de quatro semanas com quem escreve e quem desenha: metade das peças sai com prancha e metade sem. Três medidas decidem se vale continuar.",
    measures: [
      "Rodadas de ajuste por peça",
      "Tempo entre o briefing aprovado e a primeira versão",
      "Nota de quem desenha para o material recebido, de 1 a 5",
    ],
  },
  record: {
    title: "Ficha do projeto",
    rows: [
      ["Estado", "Protótipo funcionando, sem uso por equipe"],
      ["Período", "2026"],
      ["Papel", "Produto, regra de decisão, conteúdo e validação"],
      ["Stack", "TypeScript, React, Astro, three.js, Python, SigLIP 2"],
      ["Dados", "Briefings fictícios e {n} fotos reais com licença livre"],
      ["Testes", "{tests} automáticos, em cada mudança"],
    ],
  },
};
