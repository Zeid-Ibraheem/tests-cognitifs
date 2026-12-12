// Mise en forme des valeurs pour l'affichage.
import type { Metric } from "../core/types";

const nf = (decimals: number) =>
  new Intl.NumberFormat("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export function formatValue(value: number | null | undefined, metric: Metric): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  if (metric.percent) return `${nf(0).format(value * 100)} %`;
  const text = nf(metric.decimals ?? 0).format(value);
  return metric.unit ? `${text} ${metric.unit}` : text;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });
}

export function formatDuration(ms: number): string {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`;
}
