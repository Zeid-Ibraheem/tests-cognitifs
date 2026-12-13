// Grille de cases cliquables, commune aux jeux de mémoire (séquences, mémoire visuelle, Chimp).
import { h } from "../../core/dom";

export interface Board {
  el: HTMLElement;
  cells: HTMLButtonElement[];
  setState(index: number, state: string | null): void;
  clearAll(): void;
}

export function createBoard(cols: number, rows = cols, className = ""): Board {
  const cells = Array.from({ length: cols * rows }, (_, i) =>
    h("button", { type: "button", class: "case", "data-i": i, "aria-label": `Case ${i + 1}` }));
  const el = h("div", { class: `plateau ${className}`.trim(), style: `--cols:${cols};--rows:${rows}` }, ...cells);
  return {
    el,
    cells,
    setState(index, state) {
      if (state === null) delete cells[index].dataset.etat;
      else cells[index].dataset.etat = state;
    },
    clearAll() {
      for (const c of cells) {
        delete c.dataset.etat;
        c.textContent = "";
      }
    },
  };
}

// index de la case touchée (null si à côté)
export function cellIndex(target: EventTarget | null): number | null {
  const el = (target as HTMLElement | null)?.closest?.(".case") as HTMLElement | null;
  return el ? Number(el.dataset.i) : null;
}
