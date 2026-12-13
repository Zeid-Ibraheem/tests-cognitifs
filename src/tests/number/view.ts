// Mémoire des nombres : affichage, compte à rebours, saisie.
import { h } from "../../core/dom";
import { createRng } from "../../core/random";
import { createRun } from "../../core/run";
import { nextFrame, wait } from "../../core/timing";
import type { Run, RunContext } from "../../core/types";
import { statusBar } from "../shared/status";
import { NUMBER_CONFIGS, NumberSession } from "./logic";

export function startNumber(area: HTMLElement, ctx: RunContext): Run {
  return createRun(({ signal, finish, fail }) => {
    const session = new NumberSession(NUMBER_CONFIGS[ctx.modeId], createRng(ctx.seed));
    const status = statusBar();
    const centre = h("div", { class: "jeu-centre" });
    area.replaceChildren(status.el, centre);

    const showNumber = async () => {
      const { digits, displayMs } = session.next();
      status.set(`Niveau ${session.level}`, session.backward ? "À l'envers" : "");
      const bar = h("div", { class: "minuteur" }, h("i", { style: `animation-duration:${displayMs}ms` }));
      centre.replaceChildren(h("div", { class: "jeu-grand nombre" }, digits), bar);
      await wait(displayMs, signal);
      ask();
    };

    const ask = () => {
      const input = h("input", {
        type: "text", inputmode: "numeric", autocomplete: "off", class: "champ-nombre",
        "aria-label": "Ton nombre", enterkeyhint: "done",
      });
      const submit = h("button", { class: "bouton jaune", type: "submit" }, "Valider");
      const form = h("form", { class: "formulaire-nombre" }, input, submit);
      centre.replaceChildren(
        h("p", { class: "jeu-titre-petit" }, session.backward ? "Tape le nombre à l'envers" : "Quel était le nombre ?"),
        form,
      );
      input.focus();
      let shownAt = 0;
      void nextFrame().then((t) => (shownAt = t));
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!input.value.trim()) return;
        const expected = session.expected();
        const shown = session.next().digits;
        const ok = session.answer(input.value, e.timeStamp - shownAt);
        feedback(ok, shown, expected, input.value.replace(/\D/g, ""));
      }, { signal });
    };

    const feedback = (ok: boolean, shown: string, expected: string, given: string) => {
      const next = h("button", { class: "bouton jaune", type: "button" }, session.isDone ? "Voir mon score" : "Suivant");
      centre.replaceChildren(
        h("p", { class: "jeu-sous" }, "Nombre"),
        h("p", { class: "reponse" }, shown),
        h("p", { class: "jeu-sous" }, expected !== shown ? `À l'envers : ${expected}` : ""),
        h("p", { class: "jeu-sous" }, "Ta réponse"),
        h("p", { class: ok ? "reponse juste" : "reponse fausse" }, given || "—"),
        h("p", { class: "jeu-titre-petit" }, ok ? `Niveau ${session.level}` : session.isDone ? "Raté !" : "Raté, encore un essai à cette longueur"),
        next,
      );
      next.focus();
      next.addEventListener("click", () => {
        if (session.isDone) finish(session.outcome());
        else showNumber().catch((err) => !signal.aborted && fail(err));
      }, { signal });
    };

    showNumber().catch((err) => !signal.aborted && fail(err));
  });
}
