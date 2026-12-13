// Vitesse de frappe : le texte à recopier, coloré au fil de la saisie.
import { h } from "../../core/dom";
import { createRng } from "../../core/random";
import { createRun } from "../../core/run";
import type { Run, RunContext } from "../../core/types";
import { statusBar } from "../shared/status";
import { TypingSession } from "./logic";

export function startTyping(area: HTMLElement, ctx: RunContext): Run {
  return createRun(({ signal, finish }) => {
    const session = new TypingSession(createRng(ctx.seed));
    const status = statusBar();
    const chars = [...session.text].map((c) => h("span", {}, c));
    const text = h("p", { class: "texte-frappe" }, ...chars);
    const input = h("textarea", {
      class: "saisie-cachee", autocomplete: "off", autocorrect: "off", autocapitalize: "off",
      spellcheck: "false", "aria-label": "Recopie le texte ici",
    });
    const box = h("div", { class: "cadre-frappe" }, text, input);
    area.replaceChildren(status.el, h("div", { class: "jeu-centre" }, box,
      h("p", { class: "jeu-sous" }, "Le chrono démarre à la première lettre. Les erreurs se corrigent avec Retour arrière.")));
    status.set("Commence à taper", "");

    const render = () => {
      const v = session.value;
      chars.forEach((span, i) => {
        span.className = i < v.length ? (v[i] === session.text[i] ? "ok" : "faux") : i === v.length ? "curseur" : "";
      });
    };
    let tick: ReturnType<typeof setInterval> | undefined;
    signal.addEventListener("abort", () => clearInterval(tick));

    input.addEventListener("input", (e) => {
      const was = session.started;
      session.update(input.value, e.timeStamp);
      if (input.value.length > session.value.length) input.value = session.value;
      if (!was && session.started) {
        const t0 = performance.now();
        tick = setInterval(() => status.set(`${Math.floor((performance.now() - t0) / 1000)} s`, `${session.value.length} / ${session.text.length}`), 250);
      }
      render();
      if (session.isDone) {
        clearInterval(tick);
        finish(session.outcome());
      }
    }, { signal });
    box.addEventListener("pointerdown", () => setTimeout(() => input.focus()), { signal });

    render();
    input.focus();
  });
}
