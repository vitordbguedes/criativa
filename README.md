# crIAtiva

Lê um briefing e mostra o que ele pede em imagem, com o motivo de cada escolha.

[Read in English](README.en.md)

## O problema

A direção criativa costuma chegar ao design por escrito: acolhedor, moderno, com energia. Cada pessoa imagina uma foto, e a diferença só aparece quando a peça volta pronta. A crIAtiva põe fotos na mesa antes do layout, para a conversa acontecer cedo.

## O que ela faz

1. Lê o texto em português, inglês, espanhol, italiano ou francês e sublinha o que pesou.
2. Elimina as fotos ligadas ao que o briefing recusa e mostra quais saíram.
3. Dá nota a 417 fotos com licença livre e monta uma folha de contato. Cada nota abre a conta.
4. Recebe marcas de sim e não, faz perguntas quando o texto não decide e refaz a folha.
5. Exporta uma prancha com seis fotos.

As fotos podem vir de três lugares: o acervo da casa, os arquivos de quem usa e o Openverse, que reúne fotos com licença aberta. Todas passam pela mesma régua de luz, contraste, cor e espaço.

Tudo roda no navegador, sem chave e sem servidor próprio. As fotos de quem usa não saem do aparelho. A busca no Openverse envia só as palavras digitadas.

## Como decide

A nota soma assunto (50%), clima (40%) e formato (10%). O clima usa oito eixos: luz, contraste, temperatura, cor, espaço livre, gente, movimento e plano. A regra é a mesma para qualquer texto e não usa modelo na visita. Um modelo de imagem, o SigLIP 2, rodou uma vez, antes, para ligar palavras a fotos.

A pessoa escreve, marca e aprova. A ferramenta lê, ordena e explica.

Detalhes em [docs/arquitetura.md](docs/arquitetura.md) e nas [decisões](docs/decisoes).

## O que eu medi

| Pergunta                                           | Resultado                                                               |
| -------------------------------------------------- | ----------------------------------------------------------------------- |
| Ela entende o briefing? (24 briefings de prova)    | Clima: 96% do que apontou estava certo. O que evitar: 97%. Assunto: 70% |
| As seis primeiras fotos servem? (10 briefings)     | 3,2 de 6. Busca por palavra: 1,2. Sorteio: 0,3                          |
| As marcas melhoram a folha? (60 pessoas simuladas) | Quase nada: de 14,0 para 14,2 fotos certas em 24                        |

As fotos foram julgadas por um modelo com visão, o mesmo que ajudou a construir a ferramenta, e não por pessoas. Método em [docs/avaliacao.md](docs/avaliacao.md).

## Como rodar

Precisa de Node 22.12 ou mais novo.

```sh
npm ci
npm run dev                 # site em http://localhost:4321/criativa/
npm test                    # testes automáticos
npm run build               # gera site/dist
npm run e2e                 # computador e celular; no CI, também Safari e Firefox (depois do build)
node avaliacao/medir.ts     # falha se os números piorarem
```

O acervo já vem pronto. Para refazer, veja [docs/acervo.md](docs/acervo.md).

## Limites

- Nunca foi usada por uma equipe. Menos retrabalho é hipótese.
- O acervo é pequeno, sem rosto identificável e com mais fotos dos Estados Unidos.
- Em foto de fora do acervo, a ferramenta não reconhece a cena. O assunto vem do que alguém escreveu sobre ela.
- O Openverse aceita cerca de 10 buscas por dia de quem não tem conta.
- A regra não entende ironia nem referência a filme ou campanha.
- A leitura por modelo e a busca em Unsplash e Pexels (`api/`) estão escritas e desligadas. Só rodaram em testes com respostas simuladas.

## Autoria

Projeto de Vitor Guedes. Construído com agentes de IA. As fotos têm autoria própria, em [CREDITOS.md](CREDITOS.md).

© 2026 Vitor Guedes. Todos os direitos reservados.
