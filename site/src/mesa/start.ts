import type { Playing } from "./scene.ts";

/** Parte do caminho entre dois textos em que a cena fica parada, para dar tempo de ler. */
const HOLD = 0.42;

/**
 * Liga a cena ao texto. O 3D só é baixado quando a seção se aproxima, e sem
 * WebGL a seção continua inteira, só com o texto.
 */
export function start(section: HTMLElement): void {
  const host = section.querySelector<HTMLElement>(".scene");
  const steps = [...section.querySelectorAll<HTMLElement>("[data-passo]")];
  if (!host || !steps.length) return;
  let playing: Playing | null = null;

  const follow = () => {
    const middle = innerHeight / 2;
    const centers = steps.map((step) => {
      const box = step.getBoundingClientRect();
      return box.top + box.height / 2;
    });
    let at = centers.findLastIndex((center) => center <= middle);
    let next = 0;
    if (at < 0) at = 0;
    else if (at < centers.length - 1) {
      const from = centers[at] as number;
      const part = (middle - from) / ((centers[at + 1] as number) - from);
      next = Math.min(1, Math.max(0, (part - HOLD / 2) / (1 - HOLD)));
    }
    const step = at + next;
    steps.forEach((element, i) => {
      element.classList.toggle("now", i === Math.round(step));
    });
    playing?.go(step);
  };

  const nearby = new IntersectionObserver(
    async ([entry]) => {
      if (!entry?.isIntersecting) return;
      nearby.disconnect();
      try {
        const { play } = await import("./scene.ts");
        const { plan, ends } = JSON.parse(section.dataset.mesa ?? "{}");
        playing = await play(host, plan, ends);
        host.classList.add("ready");
        follow();
        new IntersectionObserver(([seen]) => playing?.show(Boolean(seen?.isIntersecting))).observe(section);
      } catch {
        section.classList.add("still");
      }
    },
    { rootMargin: "80% 0px" },
  );
  nearby.observe(section);
  addEventListener("scroll", follow, { passive: true });
  addEventListener("resize", follow);
  follow();
}
