// Chimp Test : affichage et saisie.
import { h } from "../../core/dom";
import { createRng } from "../../core/random";
import { createRun } from "../../core/run";
import type { Run, RunContext } from "../../core/types";
import { cellIndex, createBoard } from "../shared/board";
import { lives, statusBar } from "../shared/status";
import { CHIMP_CONFIGS, ChimpSession } from "./logic";

export function startChimp(area: HTMLElement, ctx: RunContext): Run {
  return createRun(({ signal, finish }) => {
    const config = CHIMP_CONFIGS[ctx.modeId];
    const session = new ChimpSession(config, createRng(ctx.seed));
    const board = createBoard(config.cols, config.rows, "plateau-chimp");
    const status = statusBar();
    const centre = h("div", { class: "jeu-centre" });
    area.replaceChildren(status.el, centre);

    const newLayout = () => {
      status.set(`${session.level} chiffres`, lives(config.strikes, session.strikes));
      board.clearAll();
      session.layout(performance.now()).forEach((cell, i) => {
        board.setState(cell, "chiffre");
        board.cells[cell].textContent = String(i + 1);
      });
      centre.replaceChildren(board.el);
    };

    const pause = (title: string) => {
      const go = h("button", { class: "bouton jaune", type: "button" }, "Continuer");
      centre.replaceChildren(
        h("p", { class: "jeu-titre-petit" }, title),
        h("p", { class: "jeu-sous" }, `Essais restants : ${session.strikes}`),
        go,
      );
      go.focus();
      go.addEventListener("click", newLayout, { signal });
    };

    board.el.addEventListener("pointerdown", (e) => {
      const cell = cellIndex(e.target);
      if (cell === null) return;
      e.preventDefault();
      const r = session.click(cell, e.timeStamp);
      if (r === "ignored") return;
      if (r === "continue") {
        board.setState(cell, null);
        board.cells[cell].textContent = "";
        if (session.hidden) board.el.dataset.cache = "oui";
        return;
      }
      delete board.el.dataset.cache;
      if (r === "level-complete") newLayout();
      else if (r === "strike") pause("Raté !");
      else finish(session.outcome());
    }, { signal });

    newLayout();
  });
}
