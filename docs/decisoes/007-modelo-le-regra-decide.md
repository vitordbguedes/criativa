# 007. Com servidor, o modelo lê e a regra decide

**Contexto.** Um modelo de linguagem entende frase que o léxico não cobre, mas pode inventar.

**Decisão.** O modelo só preenche um esquema fechado e precisa citar o trecho do briefing em cada item. O navegador confere se o trecho existe. Veto, nota, ordem e explicação continuam em código. O modelo padrão é o `claude-haiku-5-5`, pelo custo de uma extração curta, e troca por variável de ambiente.

**Consequência.** Trocar de modelo não muda a regra de negócio. Uma resposta ruim piora a leitura, mas não cria um motivo falso.
