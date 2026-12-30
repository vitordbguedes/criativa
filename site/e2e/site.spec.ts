import { readdirSync, readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const PHOTOS = new URL("../public/acervo/g/", import.meta.url);
const PAGES = ["", "en.html", "es.html", "it.html", "fr.html"];

/** Erro no console ou arquivo que não veio derruba o teste. */
function watch(page: Page): string[] {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
  });
  return problems;
}

const photos = (page: Page) => page.locator(".strips button.photo");
const ready = (page: Page) => page.waitForResponse((response) => response.url().includes("/dados/palavras."));

for (const path of PAGES) {
  test(`página ${path || "pt"} abre inteira, sem erro e acessível`, async ({ page }) => {
    const problems = watch(page);
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await photos(page).count()).toBeGreaterThanOrEqual(12);
    await expect(page.locator(".foot")).toContainText("© 2026 Vitor Guedes");
    const [content, screen] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    expect(content).toBeLessThanOrEqual(screen as number);
    const { violations } = await new AxeBuilder({ page }).exclude(".step:not(.now)").analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([]);
    expect(problems).toEqual([]);
  });
}

test("digitar um briefing refaz a leitura e a folha", async ({ page }) => {
  const loaded = ready(page);
  await page.goto("");
  await loaded;
  const before = await photos(page).first().getAttribute("aria-label");
  await page
    .getByLabel("Briefing", { exact: true })
    .fill("Hotel na montanha com neve. Silêncio, luz suave. Sem gente.");
  await expect(page.locator(".terms")).toContainText("neve");
  await expect(photos(page).first()).not.toHaveAttribute("aria-label", before as string);
  await expect(page.locator(".terms mark.out").first()).toBeVisible();
});

test("o que a pessoa escreve antes de a ferramenta ligar não se perde", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/\/Studio\..*\.js/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("", { waitUntil: "commit" });
  await page.getByLabel("Briefing", { exact: true }).fill("Hotel na montanha com neve.");
  release();
  await expect(page.locator(".terms")).toContainText("neve");
  await expect(page.getByLabel("Briefing", { exact: true })).toHaveValue("Hotel na montanha com neve.");
});

test("marcar muda a folha, e o link guarda a sessão", async ({ page, context }) => {
  const loaded = ready(page);
  await page.goto("");
  await loaded;
  const recusada = await photos(page).nth(1).getAttribute("aria-label");
  await page.getByRole("button", { name: /^Não é isso: 2$/ }).click();
  await expect(page).toHaveURL(/#/);
  const text = (label: string | null) => label?.replace(/^.*?\. /, "") as string;
  await expect(page.locator(".strips")).not.toContainText(text(recusada));
  const other = await context.newPage();
  await other.goto(page.url());
  await expect.poll(() => photos(other).count()).toBe(await photos(page).count());
  await expect(other.locator(`.strips [aria-label$="${text(recusada)}"]`)).toHaveCount(0);
});

test("a foto abre com a conta que explica a nota", async ({ page }) => {
  const loaded = ready(page);
  await page.goto("");
  await loaded;
  await photos(page).first().click();
  const detail = page.locator("dialog.detail");
  await expect(detail).toBeVisible();
  const points = await detail.locator("tbody td:last-child").allTextContents();
  const total = Number((await detail.locator("h3 span, h3").first().textContent())?.match(/(\d+) de 100/)?.[1]);
  // As parcelas são arredondadas, então a soma pode ficar um ponto acima ou abaixo.
  expect(Math.abs(points.reduce((sum, value) => sum + Number(value), 0) - total)).toBeLessThanOrEqual(1);
  await page.keyboard.press("Escape");
  await expect(detail).toBeHidden();
});

test("a prancha sai em imagem", async ({ page }) => {
  const loaded = ready(page);
  await page.goto("");
  await loaded;
  await page.getByRole("tab", { name: /Prancha/ }).click();
  await expect(page.locator(".collage img")).toHaveCount(6);
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Baixar imagem" }).click(),
  ]);
  expect(file.suggestedFilename()).toBe("criativa-prancha.png");
});

test("?lang leva para o idioma pedido", async ({ page }) => {
  await page.goto("?lang=it");
  await expect(page).toHaveURL(/it\.html/);
  await expect(page.locator("html")).toHaveAttribute("lang", "it");
});

test("com servidor ligado, o modelo lê e os bancos aparecem; se ele cai, a regra continua", async ({ page }) => {
  const api = "https://api.exemplo";
  await page.route("**/config.json", (route) => route.fulfill({ json: { api } }));
  await page.route(`${api}/**`, (route) => {
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
    const path = new URL(route.request().url()).pathname;
    if (path === "/v1/saude") return route.fulfill({ headers, json: { leitura: true, busca: true } });
    if (path === "/v1/leitura" && route.request().method() === "POST") {
      const reading = {
        axes: [{ axis: "light", side: "low", strong: true, quote: "clima de filme policial" }],
        subjects: [],
        avoid: [],
        no_people: false,
        search: "noir street",
      };
      return route.fulfill({ headers, json: reading });
    }
    return route.fulfill({ headers, status: 502, json: { erro: "bancos-fora-do-ar" } });
  });
  await page.goto("");
  await page.getByLabel("Briefing", { exact: true }).fill("Uma rua com clima de filme policial.");
  await expect(page.locator(".marked mark")).toContainText(["clima de filme policial"], { timeout: 8000 });
  await page.getByRole("button", { name: "Buscar também nos bancos de imagem" }).click();
  await expect(page.getByRole("status")).toContainText("não responderam");
  expect(await photos(page).count()).toBeGreaterThanOrEqual(12);
});

test("as fotos da pessoa são medidas, descritas e vão para a prancha", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (request) => request.method() !== "GET" && sent.push(request.url()));
  const loaded = ready(page);
  await page.goto("");
  await loaded;
  await page.getByRole("button", { name: "Escrever o meu" }).click();
  await page.getByLabel("Briefing", { exact: true }).fill("Corrida de rua à noite, clima escuro.");
  await page.getByRole("button", { name: "Minhas fotos" }).click();
  const names = readdirSync(PHOTOS).slice(0, 3);
  await page.locator(".drop input").setInputFiles([
    ...names.map((name, i) => ({
      name: i ? `IMG_00${i}.webp` : "corrida noite.webp",
      mimeType: "image/webp",
      buffer: readFileSync(new URL(name, PHOTOS)),
    })),
    { name: "quebrada.jpg", mimeType: "image/jpeg", buffer: Buffer.from("isto não é foto") },
  ]);
  await expect(photos(page)).toHaveCount(3);
  await expect(page.locator(".source [role=status]")).toContainText("ficaram de fora: 1");
  await expect(page.locator(".source summary")).toContainText("1 de 3");
  await page.getByLabel("O que aparece na foto 2").fill("praia");
  await expect(page.locator(".source summary")).toContainText("2 de 3");
  await page.getByRole("button", { name: "É isso: 1", exact: true }).click();
  await page.getByRole("tab", { name: /Prancha/ }).click();
  await expect(page.locator(".collage img")).toHaveCount(3);
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Baixar imagem" }).click(),
  ]);
  expect(file.suggestedFilename()).toBe("criativa-prancha.png");
  expect(sent).toEqual([]);
});

test("a busca aberta já vem com o assunto em inglês e mede o que chega", async ({ page }) => {
  const names = readdirSync(PHOTOS).slice(3, 7);
  const cors = { "access-control-allow-origin": "*" };
  let asked = "";
  let down = false;
  await page.route("https://api.openverse.org/**", (route) => {
    const url = new URL(route.request().url());
    const thumb = /images\/(\d)\/thumb/.exec(url.pathname);
    if (thumb) {
      const body = readFileSync(new URL(names[Number(thumb[1])] as string, PHOTOS));
      return route.fulfill({ headers: cors, contentType: "image/webp", body });
    }
    if (down) return route.fulfill({ headers: cors, status: 429, json: { detail: "limite" } });
    asked = url.search;
    const results = names.map((_, i) => ({
      id: String(i),
      title: `Runner ${i}`,
      creator: `Autora ${i}`,
      creator_url: "https://exemplo.org/a",
      foreign_landing_url: i ? "https://exemplo.org/foto" : "javascript:alert(1)",
      license: "by-sa",
      license_version: "2.0",
      tags: [{ name: "running" }],
      thumbnail: `https://api.openverse.org/v1/images/${i}/thumb/`,
    }));
    return route.fulfill({ headers: cors, json: { results } });
  });
  const loaded = ready(page);
  await page.goto("");
  await loaded;
  await page.getByRole("button", { name: "Internet" }).click();
  await expect(page.locator("#busca")).toHaveValue(/run/);
  await page.getByRole("button", { name: "Buscar", exact: true }).click();
  await expect(photos(page)).toHaveCount(4);
  expect(asked).toContain("license_type=commercial%2Cmodification");
  await photos(page).first().click();
  await expect(page.locator("dialog.detail")).toContainText("CC BY-SA 2.0");
  await page.keyboard.press("Escape");
  await expect(page.locator('a[href^="javascript"]')).toHaveCount(0);
  down = true;
  await page.getByRole("button", { name: "Buscar", exact: true }).click();
  await expect(page.locator(".source [role=status]")).toContainText("não respondeu");
  await expect(photos(page)).toHaveCount(4);
});
