// Mémoire visuelle : affichage et saisie.
import { h } from "../../core/dom";
import { createRng } from "../../core/random";
import { createRun } from "../../core/run";
import { wait } from "../../core/timing";
import type { Run, RunContext } from "../../core/types";
import { cellIndex, createBoard, type Board } from "../shared/board";
import { lives, statusBar } from "../shared/status";
import { VISUAL_CONFIGS, VisualSession } from "./logic";

export function startVisual(area: HTMLElement, ctx: RunContext): Run {
  return createRun(({ signal, finish, fail }) => {
    const config = VISUAL_CONFIGS[ctx.modeId];
    const session = new VisualSession(config, createRng(ctx.seed));
    const status = statusBar();
    const centre = h("div", { class: "jeu-centre" });
    area.replaceChildren(status.el, centre);
    let board: Board | null = null;
    let accepting = false;

    const level = async () => {
      accepting = false;
      status.set(`Niveau ${session.level}`, lives(config.lives, session.lives));
      const { side, targets } = session.newBoard();
      board = createBoard(side, side, "plateau-visuel");
      centre.replaceChildren(board.el);
      await wait(500, signal);
      for (const t of targets) board.setState(t, "allume");
      await wait(1000, signal);
      for (const t of targets) board.setState(t, null);
      accepting = true;
    };

    area.addEventListener("pointerdown", async (e) => {
      const cell = cellIndex(e.target);
      if (!accepting || cell === null || !board) return;
      e.preventDefault();
      const r = session.click(cell);
      if (r === "ignored") return;
      board.setState(cell, r === "miss" || r === "life-lost" || r === "game-over" ? "faux" : "trouve");
      if (r === "hit" || r === "miss") return;
      accepting = false;
      try {
        board.el.dataset.flash = r === "level-complete" ? "ok" : "faux";
        await wait(r === "level-complete" ? 350 : 700, signal);
        if (r === "game-over") finish(session.outcome());
        else await level();
      } catch (err) {
        if (!signal.aborted) fail(err);
      }
    }, { signal });

    level().catch((err) => !signal.aborted && fail(err));
  });
}
