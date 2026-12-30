import { expect, type Page, test } from "@playwright/test";

/** O que passa da borda, o alvo pequeno para o dedo e o campo que faz o iPhone dar zoom. */
function misfits(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const wide = document.documentElement.clientWidth;
    const coarse = matchMedia("(pointer: coarse)").matches;
    const found: string[] = [];
    if (document.documentElement.scrollWidth > wide) found.push("a página rola para o lado");
    const root = document.querySelector("dialog[open]") ?? document.body;
    for (const element of root.querySelectorAll<HTMLElement>("*")) {
      const { left, right, width, height } = element.getBoundingClientRect();
      if (!width || element.closest("svg, .skip, .scene, .leak, .track")) continue;
      const name = `${element.tagName.toLowerCase()}.${element.className}`;
      if (right > wide + 1 || left < -1) found.push(`${name} passa da borda`);
      if (!coarse) continue;
      if (element.matches(".studio button:not(.collage *)") && height < 38) found.push(`${name} baixo: ${height}`);
      const typed = element.matches("textarea, select, input:not([type=range], [type=file])");
      if (typed && Number.parseFloat(getComputedStyle(element).fontSize) < 16) found.push(`${name} dá zoom`);
    }
    return [...new Set(found)];
  });
}

const open = async (page: Page, path = "") => {
  const loaded = page.waitForResponse((response) => response.url().includes("/dados/palavras."));
  await page.goto(path);
  await loaded;
};

for (const path of ["", "fr.html"]) {
  test(`cabe na tela em cada parte da ferramenta: ${path || "pt"}`, async ({ page }) => {
    await open(page, path);
    expect(await misfits(page)).toEqual([]);
    const sources = page.locator(".sources fieldset button");
    await sources.nth(1).tap();
    await expect(page.locator(".drop")).toBeVisible();
    expect(await misfits(page)).toEqual([]);
    await sources.nth(2).tap();
    await expect(page.locator("#busca")).toBeVisible();
    expect(await misfits(page)).toEqual([]);
    await sources.nth(0).tap();
    await page.locator(".photo").first().tap();
    await expect(page.locator("dialog")).toBeVisible();
    expect(await misfits(page)).toEqual([]);
    await page.locator("dialog header button").last().tap();
    await page.locator(".bar [role=tab]").nth(1).tap();
    await expect(page.locator(".collage img").first()).toBeVisible();
    expect(await misfits(page)).toEqual([]);
  });
}

test("o atalho leva do briefing às fotos", async ({ page }) => {
  await open(page);
  await page.locator(".jump").tap();
  await expect(page.locator(".bar")).toBeInViewport();
});

test("na foto aberta, trocar e fechar ficam à mão, mesmo com a conta rolada", async ({ page }) => {
  await open(page);
  await page.locator(".photo").first().tap();
  const dialog = page.locator("dialog");
  await dialog.locator("select").scrollIntoViewIfNeeded();
  const [next, close] = [dialog.locator("header button").nth(1), dialog.locator("header button").nth(2)];
  await expect(next).toBeInViewport();
  await next.tap();
  await expect(dialog.locator("header .edge")).toHaveText("2 / 24");
  await close.tap();
  await expect(dialog).toHaveCount(0);
});

test("o dedo passa para a próxima foto", async ({ page }) => {
  await open(page);
  await page.locator(".photo").first().tap();
  await page.locator(".stage").evaluate((stage) => {
    const fire = (type: string, x: number) => {
      const touch = { identifier: 1, target: stage, clientX: x, clientY: 100 };
      const event = new Event(type, { bubbles: true });
      Object.assign(event, { touches: type === "touchend" ? [] : [touch], changedTouches: [touch] });
      stage.dispatchEvent(event);
    };
    fire("touchstart", 220);
    fire("touchend", 80);
  });
  await expect(page.locator("dialog header .edge")).toHaveText("2 / 24");
});

test("girar o aparelho com a foto aberta mantém tudo na tela", async ({ page }) => {
  await open(page);
  await page.locator(".photo").nth(2).tap();
  const size = page.viewportSize() as { width: number; height: number };
  await page.setViewportSize({ width: size.height, height: size.width });
  await expect(page.locator("dialog .stage img")).toBeInViewport({ ratio: 0.95 });
  expect(await misfits(page)).toEqual([]);
  await page.locator("dialog header button").last().tap();
  expect(await misfits(page)).toEqual([]);
});

test("arrastar o controle muda a folha", async ({ page }) => {
  await open(page);
  const axis = page.locator(".track input").first();
  const before = await axis.inputValue();
  await axis.focus();
  for (let i = 0; i < 5; i++) await axis.press("ArrowRight");
  expect(await axis.inputValue()).not.toBe(before);
  await expect(page).toHaveURL(/#/);
});
