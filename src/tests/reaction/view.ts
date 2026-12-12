// Temps de réaction : affichage et saisie. `area` est la zone de jeu : sa couleur suit l'état (data-etat).
import { h } from "../../core/dom";
import { createRng } from "../../core/random";
import { createRun } from "../../core/run";
import { nextFrame } from "../../core/timing";
import type { Run, RunContext } from "../../core/types";
import { REACTION_CONFIGS, ReactionSession } from "./logic";

type State = "wait" | "go" | "feedback";

export function startReaction(area: HTMLElement, ctx: RunContext): Run {
  return createRun(({ signal, finish }) => {
    const session = new ReactionSession(REACTION_CONFIGS[ctx.modeId], createRng(ctx.seed));
    const title = h("div", { class: "jeu-grand" });
    const detail = h("div", { class: "jeu-sous" });
    const counter = h("div", { class: "jeu-compteur" });
    area.replaceChildren(h("div", { class: "jeu-centre" }, title, detail), counter);

    let state: State = "wait";
    let timer: ReturnType<typeof setTimeout> | undefined;
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      delete area.dataset.etat;
    });

    const show = (next: State, big: string, small: string) => {
      state = next;
      area.dataset.etat = next;
      title.textContent = big;
      detail.textContent = small;
    };

    const begin = () => {
      const delay = session.beginTrial();
      counter.textContent = `Essai ${session.progress}`;
      show("wait", "Attends le vert", "");
      timer = setTimeout(async () => {
        show("go", "Clique !", "");
        const at = await nextFrame(); // image où le vert est dessiné
        if (state === "go") session.stimulusShown(at);
      }, delay);
    };

    const onInput = (timeStamp: number) => {
      if (state === "wait" || state === "go") {
        clearTimeout(timer);
        const r = session.respond(timeStamp);
        if (r.kind === "valid") show("feedback", `${Math.round(r.rtMs)} ms`, "Clique pour continuer");
        else show("feedback", "Trop tôt", "Essai refait. Clique pour continuer");
        if (session.isDone) setTimeout(() => finish(session.outcome()), 600);
        return;
      }
      if (!session.isDone) begin();
    };

    area.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      onInput(e.timeStamp);
    }, { signal });
    window.addEventListener("keydown", (e) => {
      if (e.repeat || (e.code !== "Space" && e.code !== "Enter")) return;
      e.preventDefault();
      onInput(e.timeStamp);
    }, { signal });

    begin();
  });
}
