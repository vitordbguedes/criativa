import { type Env, Refusal } from "./env.ts";

/**
 * Dois freios. Por pessoa, o limitador da própria Cloudflare, por minuto. No
 * total, um teto por dia guardado em KV, que é o que protege a conta. O KV
 * demora a se espalhar entre regiões, então o teto pode passar um pouco: o
 * limite que não falha é o de gasto, configurado no painel do provedor.
 */
export async function spend(env: Env, request: Request, kind: "leitura" | "busca", now = new Date()): Promise<void> {
  const person = request.headers.get("cf-connecting-ip") ?? "sem-ip";
  const { success } = await env.RITMO.limit({ key: `${kind}:${person}` });
  if (!success) throw new Refusal(429, "devagar");

  const cap = Number(kind === "leitura" ? env.DAILY_READINGS : env.DAILY_SEARCHES);
  const key = `${kind}:${now.toISOString().slice(0, 10)}`;
  const used = Number((await env.USO.get(key)) ?? 0);
  if (used >= cap) throw new Refusal(429, "limite-do-dia");
  await env.USO.put(key, String(used + 1), { expirationTtl: 172_800 });
}
