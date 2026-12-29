import { describe, expect, it, vi } from "vitest";
import type { Env } from "../src/env.ts";
import worker from "../src/index.ts";
import { spend } from "../src/limits.ts";
import { read } from "../src/reading.ts";
import { chosen, search } from "../src/search.ts";

const SITE = "https://vitordbguedes.github.io";
const BRIEF = "Café gelado para o verão, sem gente.";

function env(change: Partial<Env> = {}): Env {
  const store = new Map<string, string>();
  return {
    MODEL: "modelo-de-teste",
    ORIGINS: SITE,
    DAILY_READINGS: "2",
    DAILY_SEARCHES: "2",
    USO: {
      get: async (key) => store.get(key) ?? null,
      put: async (key, value) => void store.set(key, value),
    },
    RITMO: { limit: async () => ({ success: true }) },
    ...change,
  };
}

const post = (path: string, body: unknown, origin = SITE) =>
  new Request(`https://api.exemplo${path}`, { method: "POST", headers: { origin }, body: JSON.stringify(body) });

const model = (answer: object) => ({ messages: { create: vi.fn(async (_: unknown) => answer) } });
type Client = NonNullable<Parameters<typeof read>[3]>;

describe("rotas", () => {
  it("diz o que está ligado sem revelar chave", async () => {
    const response = await worker.fetch(
      new Request("https://api.exemplo/v1/saude"),
      env({ PEXELS_API_KEY: "chave-falsa" }),
    );
    const text = await response.text();
    expect(JSON.parse(text)).toEqual({ leitura: false, busca: true });
    expect(text).not.toContain("chave-falsa");
  });

  it("recusa pedido de outro site", async () => {
    const response = await worker.fetch(post("/v1/leitura", {}, "https://outro.exemplo"), env());
    expect(response.status).toBe(403);
    expect(response.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("responde desligada quando não há chave, sem gastar a cota", async () => {
    const response = await worker.fetch(post("/v1/leitura", { briefing: BRIEF, lang: "pt" }), env());
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ erro: "leitura-desligada" });
  });

  it("não aceita corpo que não é JSON nem idioma desconhecido", async () => {
    const broken = new Request("https://api.exemplo/v1/busca", {
      method: "POST",
      headers: { origin: SITE },
      body: "{",
    });
    expect((await worker.fetch(broken, env())).status).toBe(400);
    expect((await worker.fetch(post("/v1/leitura", { briefing: BRIEF, lang: "xx" }), env())).status).toBe(400);
  });
});

describe("limites", () => {
  const request = post("/v1/busca", {});

  it("para no teto do dia e volta no dia seguinte", async () => {
    const here = env();
    const day = new Date("2026-12-28T12:00:00Z");
    await spend(here, request, "busca", day);
    await spend(here, request, "busca", day);
    await expect(spend(here, request, "busca", day)).rejects.toMatchObject({ status: 429, code: "limite-do-dia" });
    await expect(spend(here, request, "busca", new Date("2026-12-29T00:00:01Z"))).resolves.toBeUndefined();
  });

  it("segura quem pede rápido demais", async () => {
    const here = env({ RITMO: { limit: async () => ({ success: false }) } });
    await expect(spend(here, request, "busca")).rejects.toMatchObject({ status: 429, code: "devagar" });
  });
});

describe("leitura", () => {
  const answer = { axes: [], subjects: [], avoid: [], no_people: true, search: "iced coffee summer" };

  it("manda o briefing como dado e devolve o que o esquema garante", async () => {
    const client = model({ stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(answer) }] });
    expect(await read(env(), BRIEF, "pt", client as unknown as Client)).toEqual(answer);
    const sent = client.messages.create.mock.calls[0]?.[0] as { model: string; messages: { content: string }[] };
    expect(sent.model).toBe("modelo-de-teste");
    expect(sent.messages[0]?.content).toContain(`<briefing>\n${BRIEF}\n</briefing>`);
  });

  it.each(["refusal", "max_tokens", "schema_enforcement_failed"])(
    "não usa resposta que parou em %s",
    async (reason) => {
      const client = model({ stop_reason: reason, content: [{ type: "text", text: '{"axes":[' }] });
      await expect(read(env(), BRIEF, "pt", client as unknown as Client)).rejects.toMatchObject({ status: 502 });
    },
  );

  it("não chama o modelo com texto curto ou longo demais", async () => {
    const client = model({});
    await expect(read(env(), "oi", "pt", client as unknown as Client)).rejects.toMatchObject({ status: 400 });
    await expect(read(env(), "a".repeat(5000), "pt", client as unknown as Client)).rejects.toMatchObject({
      status: 413,
    });
    expect(client.messages.create).not.toHaveBeenCalled();
  });
});

describe("bancos de imagem", () => {
  const unsplash = {
    results: [
      {
        id: "a1",
        width: 3,
        height: 2,
        alt_description: null,
        urls: { small: "https://images.unsplash.com/a1" },
        links: {
          html: "https://unsplash.com/photos/a1",
          download_location: "https://api.unsplash.com/photos/a1/download?ixid=1",
        },
        user: { name: "Ana", links: { html: "https://unsplash.com/@ana" } },
      },
    ],
  };
  const both = { UNSPLASH_ACCESS_KEY: "u", PEXELS_API_KEY: "p" };

  it("segue com um banco quando o outro cai", async () => {
    const get = vi.fn(async (url: string) =>
      url.includes("unsplash") ? Response.json(unsplash) : new Response("", { status: 500 }),
    );
    const photos = await search(env(both), "iced coffee", get);
    expect(photos).toHaveLength(1);
    expect(photos[0]).toMatchObject({ bank: "Unsplash", author: "Ana", alt: "" });
    expect(photos[0]?.source).toContain("utm_source=criativa");
  });

  it("avisa quando todos caem", async () => {
    const get = async () => new Response("", { status: 500 });
    await expect(search(env(both), "iced coffee", get)).rejects.toMatchObject({ status: 502 });
  });

  it("só avisa escolha no endereço do próprio Unsplash", async () => {
    const get = vi.fn(async () => new Response(""));
    await chosen(env(both), "https://api.unsplash.com/photos/a1/download?ixid=1", get);
    expect(get).toHaveBeenCalledOnce();
    for (const address of ["https://exemplo.com/", "https://api.unsplash.com.exemplo.com/photos/a1/download?x", 3]) {
      await expect(chosen(env(both), address, get)).rejects.toMatchObject({ status: 400 });
    }
    expect(get).toHaveBeenCalledOnce();
  });
});
