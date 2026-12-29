# Acervo

417 fotos do Open Images, com licença Creative Commons Atribuição 2.0. A autoria de cada uma está em `CREDITOS.md`.

## Critérios

- Licença que permite uso e adaptação com crédito.
- Sem rosto identificável e sem criança.
- Variedade de tema, luz e enquadramento, por 19 temas.

A seleção saiu de cerca de 17 mil candidatas. As descrições em cinco idiomas e os eixos de gente, movimento e plano foram escritos por um modelo com visão que olhou cada foto. Luz, contraste, temperatura, cor e espaço livre são medidos nos pixels.

## Refazer

Precisa de Python 3.13, das bibliotecas em `acervo/requirements.txt` e dos pesos do SigLIP 2. Os scripts recebem a pasta de dados, que fica fora do repositório.

| Ordem | Script        | O que faz                                    |
| ----- | ------------- | -------------------------------------------- |
| 1     | `coletar.py`  | Baixa a lista e as miniaturas das candidatas |
| 2     | `vetores.py`  | Calcula o vetor de cada foto                 |
| 3     | `escolher.py` | Propõe a seleção por tema                    |
| 4     | `palavras.py` | Calcula o vetor de cada palavra              |
| 5     | `indice.py`   | Liga palavras a fotos                        |
| 6     | `exportar.ts` | Gera imagens, índices e créditos do site     |

Palavras ofensivas são retiradas do índice por uma lista que não fica no repositório.
