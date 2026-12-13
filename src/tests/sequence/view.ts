// Mémoire des séquences : affichage et saisie.
import { h } from "../../core/dom";
import { createRng } from "../../core/random";
import { createRun } from "../../core/run";
import { wait } from "../../core/timing";
import type { Run, RunContext } from "../../core/types";
import { cellIndex, createBoard } from "../shared/board";
import { statusBar } from "../shared/status";
import { SEQUENCE_CONFIGS, SequenceSession } from "./logic";

export function startSequence(area: HTMLElement, ctx: RunContext): Run {
  return createRun(({ signal, finish, fail }) => {
    const config = SEQUENCE_CONFIGS[ctx.modeId];
    const session = new SequenceSession(config, createRng(ctx.seed));
    const board = createBoard(config.side);
    const status = statusBar();
    const hint = h("p", { class: "jeu-sous" });
    area.replaceChildren(status.el, h("div", { class: "jeu-centre" }, board.el, hint));

    let accepting = false;

    const flash = async (i: number, ms: number) => {
      board.setState(i, "allume");
      await wait(ms, signal);
      board.setState(i, null);
    };

    const playLevel = async () => {
      accepting = false;
      status.set(`Niveau ${session.level}`, config.triesPerLength > 1 ? "2 essais par niveau" : "1 seule erreur");
      hint.textContent = "Regarde bien…";
      board.el.dataset.mode = "regarder";
      await wait(600, signal);
      for (const tile of session.sequence()) {
        await flash(tile, 450);
        await wait(180, signal);
      }
      hint.textContent = "À toi : refais la séquence";
      board.el.dataset.mode = "jouer";
      accepting = true;
    };

    board.el.addEventListener("pointerdown", async (e) => {
      const i = cellIndex(e.target);
      if (!accepting || i === null) return;
      e.preventDefault();
      const r = session.press(i);
      void flash(i, 160).catch(() => {});
      if (r === "continue") return;
      accepting = false;
      try {
        if (r === "correct") {
          board.el.dataset.flash = "ok";
        } else {
          board.el.dataset.flash = "faux";
          hint.textContent = session.isDone ? "Raté !" : "Raté, nouvel essai à la même longueur";
        }
        await wait(r === "correct" ? 400 : 800, signal);
        delete board.el.dataset.flash;
        if (session.isDone) finish(session.outcome());
        else await playLevel();
      } catch (err) {
        if (!signal.aborted) fail(err);
      }
    }, { signal });

    playLevel().catch((err) => !signal.aborted && fail(err));
  });
}
