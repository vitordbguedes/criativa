# Arquitetura

A crIAtiva é um site estático com um motor de decisão que roda no navegador. O trabalho pesado, que é ligar palavra a foto, acontece uma vez, fora do site. Um servidor opcional guarda as chaves e melhora a leitura do texto, mas nunca decide foto.

```mermaid
flowchart LR
  subgraph antes["Uma vez, fora do site (acervo/)"]
    OI["Open Images<br/>17 mil candidatas"] --> ESC["Seleção<br/>417 fotos, sem rosto"]
    ESC --> FIC["Fichas<br/>descrição e cena"]
    OI --> SIG["SigLIP 2<br/>vetores de foto e palavra"]
    ESC --> MED["Medidas dos pixels"]
    SIG --> IDX["Índice palavra → fotos<br/>um por idioma"]
  end
  subgraph nav["No navegador (site/ e motor/)"]
    BRF["Briefing"] --> LER["Lê"]
    LER --> VET["Elimina"] --> NOTA["Dá nota"] --> VAR["Varia"] --> FOL["Folha de contato"]
    FOL --> MAR["Marcas e respostas"] --> LER2["Ajusta o alvo"] --> NOTA
    FOL --> PRA["Prancha"]
  end
  subgraph srv["Opcional (api/)"]
    W["Cloudflare Worker<br/>chaves e limites"] --> LLM["Claude API"]
    W --> BAN["Unsplash e Pexels"]
  end
  FIC --> FOL
  MED --> NOTA
  IDX --> LER
  IDX --> NOTA
  BRF -. "se houver servidor" .-> W
  W -. "trechos do briefing" .-> LER
```

## As partes

| Pasta        | O que faz                                                                                                             | Depende de             |
| ------------ | --------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `motor/`     | Lê o briefing, veta, dá nota, varia, aprende, pergunta, corta e monta a prancha. TypeScript puro, sem tela e sem rede | nada                   |
| `acervo/`    | Coleta as candidatas, escolhe, mede e gera o que o site carrega. Python e Node                                        | `motor/` para medir    |
| `site/`      | Página em Astro, ferramenta em React e cena em three.js                                                               | `motor/`               |
| `avaliacao/` | Gabaritos, julgamentos e os testes que geram `resultados.json`                                                        | `motor/`               |
| `api/`       | Worker com a leitura por modelo e a busca em bancos                                                                   | `motor/` para os tipos |

## O caminho de um briefing

1. **Lê.** `motor/src/reader.ts` percorre o texto com o léxico do idioma. Cada pista move um dos oito eixos. A negação tem alcance: em "sem capacete, obra e pose" os três saem, e em "sem gente, luz natural" a luz é pedido. Toda decisão guarda a posição do trecho, que o site sublinha.
2. **Elimina.** Foto ligada com força a uma palavra recusada sai antes da nota (`rank.ts`).
3. **Dá nota.** Assunto 50%, clima 40% e formato 10%, sempre com a conta aberta (`score.ts`).
4. **Varia.** Entre fotos parecidas, a segunda perde lugar para outra que mostre algo diferente.
5. **Aprende.** Cada marca move o alvo e muda o peso dos eixos (`learn.ts`). As marcas valem no máximo 35% da nota.
6. **Pergunta.** Se as melhores fotos se dividem num eixo que o briefing não citou, a ferramenta mostra uma de cada lado (`ask.ts`).

## Os oito eixos

Luz, contraste, temperatura, cor e espaço livre saem dos pixels. O valor é a posição da foto numa fila de cerca de 3 mil fotos medidas do mesmo jeito (`acervo/regua.json`), por isso o site pode dizer "mais escura que 88%". Gente, movimento e plano foram anotados olhando cada foto, em cinco degraus.

## O índice de palavras

O SigLIP 2 coloca palavra e foto no mesmo espaço. `acervo/indice.py` compara cada palavra com as 17 mil candidatas, guarda as até 40 fotos do acervo mais próximas e a força de cada ligação. O resultado é um texto de cerca de 300 KB por idioma, que o navegador consulta sem rodar modelo.

Uma palavra só vira assunto se der para vê-la numa foto. "Padeiro" vira, "estratégia" não. Quem separa é um classificador pequeno, treinado em listas escritas à mão (`acervo/visivel.json`).

## Com e sem servidor

O site lê `config.json` ao abrir. Sem endereço, ele funciona inteiro com a regra e o acervo próprio. Com endereço, pergunta em `/v1/saude` o que está ligado:

- **Leitura.** O modelo devolve eixos, assuntos e recusas, cada um com o trecho do briefing que o sustenta. Item cujo trecho não existe no texto é descartado, e o que a regra vetou continua vetado (`motor/src/live.ts`).
- **Bancos.** A busca traz fotos do Unsplash e do Pexels, com crédito e sem nota, porque a crIAtiva não mediu essas fotos.

Qualquer falha devolve o site ao modo por regra. O briefing não é gravado em nenhum dos dois casos.

## O que o site guarda

Nada em servidor. A sessão inteira (texto, marcas, respostas e ajustes) vai no endereço da página, depois do `#`, que o navegador não envia ao servidor. É isso que o botão "Copiar link" compartilha.
