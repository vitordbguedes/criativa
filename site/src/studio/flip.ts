import { type RefObject, useLayoutEffect, useRef } from "react";

/**
 * Quando a folha muda, cada foto desliza do lugar antigo para o novo. Sem isso
 * não dá para perceber que a mesma foto subiu ou desceu.
 */
export function useFlip(container: RefObject<HTMLElement | null>, key: string): void {
  const places = useRef(new Map<string, DOMRect>());

  // biome-ignore lint/correctness/useExhaustiveDependencies: a chave muda quando a ordem muda, e só aí há o que animar
  useLayoutEffect(() => {
    const root = container.current;
    if (!root) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = new Map<string, DOMRect>();
    const first = places.current.size === 0;
    for (const element of root.querySelectorAll<HTMLElement>("[data-flip]")) {
      const id = element.dataset.flip as string;
      const now = element.getBoundingClientRect();
      const before = places.current.get(id);
      next.set(id, now);
      if (still || first) continue;
      if (!before) {
        element.animate(
          [
            { opacity: 0, filter: "brightness(2.4)" },
            { opacity: 1, filter: "none" },
          ],
          {
            duration: 520,
            easing: "ease-out",
          },
        );
        continue;
      }
      const dx = before.left - now.left;
      const dy = before.top - now.top;
      if (Math.abs(dx) + Math.abs(dy) < 1) continue;
      element.animate(
        [
          { transformOrigin: "0 0", transform: `translate(${dx}px, ${dy}px) scale(${before.width / now.width})` },
          { transformOrigin: "0 0", transform: "none" },
        ],
        { duration: 420, easing: "cubic-bezier(.2, .7, .2, 1)" },
      );
    }
    places.current = next;
  }, [container, key]);
}
