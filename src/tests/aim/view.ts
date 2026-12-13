// Aim Trainer : terrain plein écran dans la zone de jeu, une cible à la fois.
import { h } from "../../core/dom";
import { createRng } from "../../core/random";
import { createRun } from "../../core/run";
import type { Run, RunContext } from "../../core/types";
import { statusBar } from "../shared/status";
import { AIM_CONFIGS, AimSession } from "./logic";

export function startAim(area: HTMLElement, ctx: RunContext): Run {
  return createRun(({ signal, finish }) => {
    const config = AIM_CONFIGS[ctx.modeId];
    const status = statusBar();
    const field = h("div", { class: "terrain" });
    const target = h("div", { class: "cible", style: `--r:${config.radius}px` });
    const hint = h("p", { class: "terrain-aide" }, "Touche la cible pour commencer");
    field.append(target, hint);
    area.replaceChildren(status.el, field);

    const rect = field.getBoundingClientRect();
    const session = new AimSession(config, createRng(ctx.seed), { width: rect.width, height: rect.height });

    const place = () => {
      const p = session.nextTarget();
      target.style.left = `${p.x}px`;
      target.style.top = `${p.y}px`;
      status.set(`Restantes : ${session.remaining}`, "");
    };

    field.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const r = field.getBoundingClientRect();
      const res = session.click({ x: e.clientX - r.left, y: e.clientY - r.top }, e.timeStamp);
      if (res === "miss") {
        field.dataset.rate = "oui";
        setTimeout(() => delete field.dataset.rate, 120);
        return;
      }
      hint.remove();
      if (session.isDone) finish(session.outcome());
      else place();
    }, { signal });

    place();
  });
}
