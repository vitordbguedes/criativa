# Avaliação

`node avaliacao/medir.ts` refaz as três medidas e falha se alguma piorar. Roda a cada mudança, no GitHub Actions. Com `--gravar`, atualiza `avaliacao/resultados.json`, de onde o site tira os números.

## Leitura

48 briefings fictícios com gabarito (`avaliacao/leitura/briefings.json`), escritos antes do léxico. 24 serviram para ajustar e 24 só para a prova final.

|              | Do que apontou, certo | Do que havia, achou |
| ------------ | --------------------- | ------------------- |
| Clima        | 96%                   | 99%                 |
| O que evitar | 97%                   | 79%                 |
| Assunto      | 70%                   | 91%                 |

O assunto erra por excesso: a ferramenta trata como tema palavras que o gabarito não marcou.

## Ordem das fotos

Dois briefings de prova por idioma. As seis primeiras fotos de cada variante foram juntadas, embaralhadas e julgadas sem indicação de origem: 0 não serve, 1 lembra de longe, 2 serve, 3 é o que o briefing pede. São 251 notas em `avaliacao/ordem/julgamentos.json`. Conta como adequada a foto com 2 ou 3.

| Variante                                  | Adequadas, de 6 |
| ----------------------------------------- | --------------- |
| Completa                                  | 3,2             |
| Sem o veto                                | 3,2             |
| Só assunto                                | 2,9             |
| Só clima                                  | 0,8             |
| Palavras do briefing na descrição da foto | 1,2             |
| Sorteio                                   | 0,3             |

O assunto carrega quase todo o resultado. O veto não mudou o topo nesses dez briefings. Com amostra desse tamanho, a diferença entre 3,2 e 2,9 não prova que a regra completa é melhor que só o assunto.

## Marcas

60 diretores de arte simulados, cada um com três eixos preferidos e uma foto de que gosta muito. Eles marcam oito fotos, e uma em cada dez marcas sai trocada. A folha tinha 14,0 das 24 preferidas antes das marcas e 14,2 depois.

Testei nove combinações de pesos com os briefings de ajuste. Nenhuma passou de meio ponto de ganho, então mantive a regra e registrei o resultado.

## O que isto não prova

- Quem julgou foi um modelo com visão, o mesmo que ajudou a construir a ferramenta. Falta julgamento de pessoas.
- Dez briefings são poucos.
- Nenhuma medida fala de tempo ou retrabalho.

`avaliacao/busca/rotulos.tsv` guarda os rótulos usados na conferência manual do índice de palavras. Esses números não entram no site.
