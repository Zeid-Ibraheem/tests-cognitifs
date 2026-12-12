// Comparaison d'un résultat à son propre historique (même test, même mode, même appareil).
import type { Direction } from "../core/types";
import { median, percentileRank } from "./descriptive";

export const RELIABLE_AFTER = 5; // sessions avant une référence fiable (effet d'apprentissage)
const RECENT = 10;

export interface HistoryComparison {
  previousCount: number;
  best: number | null; // meilleur score avant celui-ci
  recentMedian: number | null; // médiane des 10 dernières sessions
  rank: number | null; // part des sessions passées moins bonnes (0 à 1)
  isPersonalBest: boolean;
  reliable: boolean;
}

export function compareToHistory(score: number | null, previous: readonly number[], direction: Direction): HistoryComparison {
  const higher = direction === "higher";
  const best = previous.length === 0 ? null : higher ? Math.max(...previous) : Math.min(...previous);
  return {
    previousCount: previous.length,
    best,
    recentMedian: median(previous.slice(-RECENT)),
    rank: score === null ? null : percentileRank(score, previous, higher),
    isPersonalBest: score !== null && best !== null && (higher ? score > best : score < best),
    reliable: previous.length >= RELIABLE_AFTER,
  };
}
