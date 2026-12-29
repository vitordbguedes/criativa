# 008. Um Worker pequeno guarda as chaves

**Contexto.** Chave em site estático fica visível para qualquer pessoa.

**Decisão.** Um Cloudflare Worker recebe o pedido do endereço do site, aplica limite por minuto e teto por dia e chama os serviços. Não há banco de dados nem conta de usuário.

**Consequência.** O teto diário usa o KV, que demora a se espalhar entre regiões e pode passar um pouco. O limite de gasto no painel de cada provedor é a trava final.
