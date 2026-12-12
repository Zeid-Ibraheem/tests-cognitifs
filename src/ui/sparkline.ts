// Mini-courbe des dernières sessions (SVG, sans bibliothèque). Plus haut = mieux, quel que soit le test.
import type { Direction } from "../core/types";

const NS = "http://www.w3.org/2000/svg";

export function sparkline(values: number[], direction: Direction, width = 96, height = 28): SVGSVGElement {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("class", "mini-courbe");
  svg.setAttribute("aria-hidden", "true");
  if (values.length < 2) return svg;

  const ys = direction === "higher" ? values : values.map((v) => -v);
  const lo = Math.min(...ys);
  const span = Math.max(...ys) - lo || 1;
  const pts = ys.map((y, i) => [
    (i / (ys.length - 1)) * (width - 4) + 2,
    height - 3 - ((y - lo) / span) * (height - 6),
  ]);

  const line = document.createElementNS(NS, "polyline");
  line.setAttribute("points", pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" "));
  const dot = document.createElementNS(NS, "circle");
  const [x, y] = pts.at(-1)!;
  dot.setAttribute("cx", x.toFixed(1));
  dot.setAttribute("cy", y.toFixed(1));
  dot.setAttribute("r", "2.5");
  svg.append(line, dot);
  return svg;
}

export function icon(svgContent: string, className = "icone"): SVGSVGElement {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", className);
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = svgContent; // contenu écrit dans le code des tests, jamais venu de l'extérieur
  return svg;
}
