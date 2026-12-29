import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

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
