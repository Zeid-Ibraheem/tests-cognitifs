// Temps de réaction : affichage et saisie.
import { createRng } from "../../core/random";
import { createRun } from "../../core/run";
import { nextFrame } from "../../core/timing";
import type { Run, RunContext } from "../../core/types";
import { h } from "../../core/dom";
import { REACTION_CONFIGS, ReactionSession } from "./logic";

type State = "ready" | "wait" | "go" | "feedback";

export function startReaction(area: HTMLElement, ctx: RunContext): Run {
  return createRun(({ signal, finish }) => {
    const session = new ReactionSession(REACTION_CONFIGS[ctx.modeId], createRng(ctx.seed));
    const title = h("div", { class: "reaction-titre" });
    const detail = h("div", { class: "reaction-detail" });
    const zone = h("div", { class: "reaction zone-tap", role: "button", tabindex: 0 }, title, detail);
    area.replaceChildren(zone);
    zone.focus();

    let state: State = "ready";
    let timer: ReturnType<typeof setTimeout> | undefined;
    signal.addEventListener("abort", () => clearTimeout(timer));

    const show = (next: State, big: string, small: string) => {
      state = next;
      zone.dataset.etat = next;
      title.textContent = big;
      detail.textContent = small;
    };

    const begin = () => {
      const delay = session.beginTrial();
      show("wait", "Attends le vert…", `Essai ${session.progress}`);
      timer = setTimeout(async () => {
        show("go", "Maintenant !", "");
        const at = await nextFrame(); // image où le vert est dessiné
        if (state === "go") session.stimulusShown(at);
      }, delay);
    };

    const onInput = (timeStamp: number) => {
      if (state === "wait" || state === "go") {
        clearTimeout(timer);
        const r = session.respond(timeStamp);
        if (r.kind === "valid") {
          show("feedback", `${Math.round(r.rtMs)} ms`, "Clique ou appuie sur Espace pour continuer");
        } else {
          show("feedback", "Trop tôt !", "Essai non compté. Clique pour recommencer.");
        }
        if (session.isDone) setTimeout(() => finish(session.outcome()), 700);
        return;
      }
      if (!session.isDone) begin();
    };

    zone.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      onInput(e.timeStamp);
    }, { signal });
    window.addEventListener("keydown", (e) => {
      if (e.repeat || (e.code !== "Space" && e.code !== "Enter")) return;
      e.preventDefault();
      onInput(e.timeStamp);
    }, { signal });

    show("ready", "Prêt ?", "Clique ou appuie sur Espace pour lancer le premier essai");
  });
}
