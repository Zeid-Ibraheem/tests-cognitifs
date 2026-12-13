// Ligne d'état en haut de la zone de jeu (niveau, vies, score…).
import { h } from "../../core/dom";

export function lives(total: number, left: number): HTMLElement {
  return h("span", { class: "vies", "aria-label": `${left} vies sur ${total}` },
    ...Array.from({ length: total }, (_, i) => h("i", { class: i < left ? "vie" : "vie perdue" })));
}

export function statusBar(): { el: HTMLElement; set(left: Node | string, right: Node | string): void } {
  const l = h("span", {});
  const r = h("span", {});
  return {
    el: h("div", { class: "jeu-compteur" }, l, r),
    set(left, right) {
      l.replaceChildren(left);
      r.replaceChildren(right);
    },
  };
}
