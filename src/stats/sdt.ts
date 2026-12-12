// Théorie de la détection du signal (tests « déjà vu / nouveau »).
// d′ = z(taux de bonnes détections) − z(taux de fausses alarmes) : capacité à distinguer, sans le biais.
// c  = −(z(H) + z(F)) / 2 : biais (> 0 prudent, répond plutôt « nouveau » ; < 0 répond plutôt « vu »).
// Correction log-linéaire (Hautus, 1995) : +0,5 à chaque case, évite les taux de 0 ou 1 (z infini).
import { inverseNormal } from "./normal";

export interface SdtCounts {
  hits: number; // « vu » sur un mot déjà vu
  misses: number; // « nouveau » sur un mot déjà vu
  falseAlarms: number; // « vu » sur un mot nouveau
  correctRejections: number; // « nouveau » sur un mot nouveau
}

export interface SdtResult {
  hitRate: number | null;
  falseAlarmRate: number | null;
  dPrime: number | null;
  criterion: number | null;
}

export function signalDetection(n: SdtCounts): SdtResult {
  const signal = n.hits + n.misses;
  const noise = n.falseAlarms + n.correctRejections;
  const hitRate = signal > 0 ? n.hits / signal : null;
  const falseAlarmRate = noise > 0 ? n.falseAlarms / noise : null;
  if (signal === 0 || noise === 0) return { hitRate, falseAlarmRate, dPrime: null, criterion: null };

  const h = (n.hits + 0.5) / (signal + 1);
  const f = (n.falseAlarms + 0.5) / (noise + 1);
  const zh = inverseNormal(h);
  const zf = inverseNormal(f);
  return { hitRate, falseAlarmRate, dPrime: zh - zf, criterion: -(zh + zf) / 2 };
}
