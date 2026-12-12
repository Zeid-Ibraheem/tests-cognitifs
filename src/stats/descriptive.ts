// Statistiques de base. Liste vide → null (jamais NaN).

export function mean(xs: readonly number[]): number | null {
  if (xs.length === 0) return null;
  return xs.reduce((s, x) => s + x, 0) / xs.length;
}

// quantile par interpolation linéaire (méthode 7, celle de R et Excel)
export function quantile(xs: readonly number[], q: number): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}

export function median(xs: readonly number[]): number | null {
  return quantile(xs, 0.5);
}

// écart-type d'échantillon (n − 1)
export function standardDeviation(xs: readonly number[]): number | null {
  if (xs.length < 2) return null;
  const m = mean(xs)!;
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1));
}

export function min(xs: readonly number[]): number | null {
  return xs.length === 0 ? null : Math.min(...xs);
}

export function max(xs: readonly number[]): number | null {
  return xs.length === 0 ? null : Math.max(...xs);
}

export function ratio(part: number, total: number): number | null {
  return total === 0 ? null : part / total;
}

// médiane glissante sur les `window` dernières valeurs (lisse les courbes de progression)
export function rollingMedian(xs: readonly number[], window: number): number[] {
  return xs.map((_, i) => median(xs.slice(Math.max(0, i - window + 1), i + 1))!);
}

// part des valeurs strictement moins bonnes que `value` (rang dans son propre historique)
export function percentileRank(value: number, history: readonly number[], higherIsBetter: boolean): number | null {
  if (history.length === 0) return null;
  const worse = history.filter((h) => (higherIsBetter ? h < value : h > value)).length;
  const ties = history.filter((h) => h === value).length;
  return (worse + ties / 2) / history.length;
}
