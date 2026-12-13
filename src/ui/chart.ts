// Courbe de progression (uPlot : petite bibliothèque de graphiques rapide).
// Axe horizontal = numéro de session : chaque séance compte pareil, quel que soit l'écart de dates.
import uPlot from "uplot";
import "uplot/dist/uPlot.min.css";
import type { MainMetric } from "../core/types";
import { rollingMedian } from "../stats/descriptive";
import { formatDate, formatValue } from "./format";

export interface Point {
  date: string; // ISO 8601
  value: number;
}

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export function progressChart(container: HTMLElement, points: Point[], metric: MainMetric): () => void {
  const values = points.map((p) => p.value);
  const data: uPlot.AlignedData = [points.map((_, i) => i + 1), values, rollingMedian(values, 5)];
  const axis = { stroke: css("--gris"), grid: { stroke: css("--grille") }, ticks: { stroke: css("--grille") }, font: `14px ${css("--police-texte")}`, labelFont: `14px ${css("--police-texte")}` };
  const plain = { ...metric, unit: undefined };

  const chart = new uPlot({
    width: container.clientWidth || 600,
    height: 260,
    cursor: { drag: { x: false, y: false } },
    legend: { show: false },
    scales: { x: { time: false } },
    axes: [
      { ...axis, label: "Session", incrs: [1, 2, 5, 10, 20, 50, 100, 200, 500], values: (_u, ticks) => ticks.map(String) },
      { ...axis, size: 60, label: metric.unit ?? "", values: (_u, ticks) => ticks.map((t) => formatValue(t, plain)) },
    ],
    series: [
      { label: "Date", value: (_u, v) => (v == null ? "—" : formatDate(points[v - 1].date)) },
      {
        label: "Session", stroke: css("--gris"), width: 1,
        points: { show: true, size: 6, fill: css("--gris") },
        value: (_u, v) => formatValue(v, metric),
      },
      { label: "Tendance (médiane des 5 dernières)", stroke: css("--bleu"), width: 2, points: { show: false }, value: (_u, v) => formatValue(v, metric) },
    ],
  }, data, container);

  const legend = document.createElement("p");
  legend.className = "legende";
  legend.innerHTML = 'Points gris : chaque session. <span class="tendance">Ligne bleue : ta tendance</span> (médiane des 5 dernières).';
  container.append(legend);

  // suit la largeur de la page
  const resize = new ResizeObserver(() => chart.setSize({ width: container.clientWidth, height: 260 }));
  resize.observe(container);
  return () => {
    resize.disconnect();
    chart.destroy();
    legend.remove();
  };
}
