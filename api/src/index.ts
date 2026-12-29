import { LANGS, type Lang } from "@criativa/motor";
import { type Env, Refusal } from "./env.ts";
import { spend } from "./limits.ts";
import { read } from "./reading.ts";
import { chosen, search } from "./search.ts";

/**
 * Servidor da crIAtiva. Guarda as chaves e nada mais: não grava briefing, não
 * decide foto e não tem conta de usuário. Se ele cair, o site continua com a
 * leitura por regra e o acervo próprio.
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("origin") ?? "";
    const allowed = env.ORIGINS.split(",").includes(origin);
    const headers = {
      "cache-control": "no-store",
      vary: "origin",
      ...(allowed && {
        "access-control-allow-origin": origin,
        "access-control-allow-headers": "content-type",
        "access-control-allow-methods": "GET, POST",
        "access-control-max-age": "86400",
      }),
    };
    if (request.method === "OPTIONS") return new Response(null, { status: allowed ? 204 : 403, headers });
    try {
      return Response.json(await route(request, env, allowed), { headers });
    } catch (error) {
      if (error instanceof Refusal) return Response.json({ erro: error.code }, { status: error.status, headers });
      // O texto do briefing nunca vai para o registro: só o tipo do erro.
      console.error(error instanceof Error ? error.name : "erro");
      return Response.json({ erro: "falha" }, { status: 502, headers });
    }
  },
};

async function route(request: Request, env: Env, allowed: boolean): Promise<unknown> {
  const { pathname } = new URL(request.url);
  if (request.method === "GET" && pathname === "/v1/saude") {
    return {
      leitura: Boolean(env.ANTHROPIC_API_KEY),
      busca: Boolean(env.UNSPLASH_ACCESS_KEY || env.PEXELS_API_KEY),
    };
  }
  if (request.method !== "POST") throw new Refusal(404, "nao-existe");
  if (!allowed) throw new Refusal(403, "origem");
  const body = await bodyOf(request);
  switch (pathname) {
    case "/v1/leitura": {
      const lang = body.lang as Lang;
      if (!LANGS.includes(lang)) throw new Refusal(400, "idioma");
      if (!env.ANTHROPIC_API_KEY) throw new Refusal(503, "leitura-desligada");
      await spend(env, request, "leitura");
      return read(env, body.briefing, lang);
    }
    case "/v1/busca":
      await spend(env, request, "busca");
      return search(env, body.busca);
    case "/v1/escolha":
      await chosen(env, body.endereco);
      return { ok: true };
    default:
      throw new Refusal(404, "nao-existe");
  }
}

async function bodyOf(request: Request): Promise<Record<string, unknown>> {
  if (Number(request.headers.get("content-length") ?? 0) > 16_384) throw new Refusal(413, "pedido-grande");
  try {
    const body: unknown = await request.json();
    if (body && typeof body === "object") return body as Record<string, unknown>;
  } catch {}
  throw new Refusal(400, "pedido-invalido");
}
