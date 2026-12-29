# 004. O modelo de imagem roda antes, não na visita

**Contexto.** Busca por significado costuma pedir um modelo no servidor ou dezenas de megabytes no navegador.

**Decisão.** O vocabulário é finito, então a ligação entre cerca de 9 mil palavras por idioma e as fotos é calculada uma vez e vira um arquivo de texto.

**Consequência.** Palavra fora do vocabulário não é encontrada, e trocar o acervo exige recalcular. Ler um briefing e ordenar as 417 fotos levou 1,6 ms em média, medido no Node em 29/12/2026, sem chamada paga.
