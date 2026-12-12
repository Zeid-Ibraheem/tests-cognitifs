// Mémoire verbale : affichage et saisie.
import { h } from "../../core/dom";
import { createRng } from "../../core/random";
import { createRun } from "../../core/run";
import { nextFrame } from "../../core/timing";
import type { Run, RunContext } from "../../core/types";
import { VERBAL_CONFIGS, VerbalSession, type WordBand } from "./logic";
import bank from "./mots-fr.json";

export function startVerbal(area: HTMLElement, ctx: RunContext): Run {
  return createRun(({ signal, finish }) => {
    const config = VERBAL_CONFIGS[ctx.modeId];
    const session = new VerbalSession(bank.tranches as WordBand[], config, createRng(ctx.seed));
    const mainKey = config.lives === null ? "dPrime" : "score";

    const left = h("span", {});
    const score = h("span", {});
    const word = h("div", { class: "jeu-grand verbal-mot", "aria-live": "polite" });
    const seenBtn = h("button", { class: "bouton-jeu", type: "button" }, "Déjà vu", h("kbd", {}, "V"));
    const newBtn = h("button", { class: "bouton-jeu", type: "button" }, "Nouveau", h("kbd", {}, "N"));
    area.replaceChildren(
      h("div", { class: "jeu-compteur verbal-statut" }, left, score),
      h("div", { class: "jeu-centre" }, word, h("div", { class: "verbal-boutons" }, seenBtn, newBtn)),
    );

    let shownAt = 0;
    let busy = true; // ignore les appuis tant que le mot n'est pas dessiné

    const renderStatus = () => {
      left.replaceChildren(config.lives !== null
        ? h("span", { class: "vies", "aria-label": `${session.lives} vies` },
          ...Array.from({ length: config.lives }, (_, i) => h("i", { class: i < session.lives! ? "vie" : "vie perdue" })))
        : `Mot ${Math.min(session.trialCount + 1, config.length!)} sur ${config.length}`);
      score.textContent = `Score ${session.score}`;
    };

    const showNext = async () => {
      busy = true;
      word.textContent = session.next().word;
      word.classList.remove("erreur");
      renderStatus();
      shownAt = await nextFrame();
      busy = false;
    };

    const answer = (saidSeen: boolean, timeStamp: number) => {
      if (busy || session.isDone) return;
      const trial = session.answer(saidSeen, timeStamp - shownAt);
      if (session.isDone) {
        busy = true;
        renderStatus();
        finish(session.outcome(mainKey));
        return;
      }
      if (!trial.correct) {
        // erreur : bref signal avant le mot suivant
        busy = true;
        word.classList.add("erreur");
        renderStatus();
        setTimeout(() => !signal.aborted && void showNext(), 350);
      } else {
        void showNext();
      }
    };

    seenBtn.addEventListener("pointerdown", (e) => answer(true, e.timeStamp), { signal });
    newBtn.addEventListener("pointerdown", (e) => answer(false, e.timeStamp), { signal });
    window.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      if (e.code === "KeyV") answer(true, e.timeStamp);
      else if (e.code === "KeyN") answer(false, e.timeStamp);
    }, { signal });

    void showNext();
  });
}
