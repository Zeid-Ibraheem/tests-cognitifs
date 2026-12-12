// Mémoire verbale (reconnaissance continue) : logique pure.
// À chaque essai : un mot déjà vu (avec probabilité repeatProbability) ou un mot nouveau,
// tiré dans une tranche de fréquence au hasard. On note le délai depuis la dernière apparition.
import { pick, randomInt, shuffled, type Rng } from "../../core/random";
import type { TestOutcome } from "../../core/types";
import { median, ratio } from "../../stats/descriptive";
import { signalDetection } from "../../stats/sdt";

export interface WordBand {
  id: string;
  nom: string;
  mots: string[];
}

export interface VerbalConfig {
  lives: number | null; // null = pas de vies (longueur fixe)
  length: number | null; // null = jusqu'à épuisement des vies
  repeatProbability: number;
  warmup: number; // premiers essais toujours nouveaux (rien à répéter au début)
}

export const VERBAL_CONFIGS: Record<string, VerbalConfig> = {
  arcade: { lives: 3, length: null, repeatProbability: 0.5, warmup: 3 },
  standard: { lives: null, length: 120, repeatProbability: 0.5, warmup: 3 },
};

// tranches de délai (nombre de mots écoulés) pour la courbe d'oubli
export const LAG_BUCKETS = [
  { key: "lag1to5", label: "1 à 5 mots", min: 1, max: 5 },
  { key: "lag6to20", label: "6 à 20 mots", min: 6, max: 20 },
  { key: "lag21plus", label: "21 mots et plus", min: 21, max: Infinity },
] as const;

export interface VerbalTrial {
  index: number;
  word: string;
  band: string;
  isOld: boolean;
  lag: number | null; // mots écoulés depuis la dernière apparition
  saidSeen: boolean;
  correct: boolean;
  rtMs: number;
}

interface Current {
  word: string;
  band: string;
  isOld: boolean;
  lag: number | null;
}

export class VerbalSession {
  private readonly pools: Map<string, string[]>; // mots encore jamais montrés, par tranche
  private readonly bandOf = new Map<string, string>();
  private readonly lastShown = new Map<string, number>(); // mot → index de sa dernière apparition
  private readonly log: VerbalTrial[] = [];
  private current: Current | null = null;
  private livesLeft: number | null;

  constructor(bands: WordBand[], private readonly config: VerbalConfig, private readonly rng: Rng) {
    const usable = bands.filter((b) => b.mots.length > 0);
    if (usable.length === 0) throw new Error("Aucun mot disponible");
    this.pools = new Map(usable.map((b) => [b.id, shuffled(rng, b.mots)]));
    this.livesLeft = config.lives;
  }

  get lives(): number | null {
    return this.livesLeft;
  }

  get score(): number {
    return this.log.filter((t) => t.correct).length;
  }

  get trialCount(): number {
    return this.log.length;
  }

  get isDone(): boolean {
    if (this.livesLeft !== null && this.livesLeft <= 0) return true;
    if (this.config.length !== null && this.log.length >= this.config.length) return true;
    return [...this.pools.values()].every((p) => p.length === 0) && this.lastShown.size === 0;
  }

  // mot à afficher
  next(): Current {
    if (this.current) return this.current;
    const index = this.log.length;
    const previous = this.log.at(-1)?.word;
    const candidates = [...this.lastShown.keys()].filter((w) => w !== previous);
    const remaining = [...this.pools.entries()].filter(([, p]) => p.length > 0);
    const repeat = candidates.length > 0 && index >= this.config.warmup &&
      (remaining.length === 0 || this.rng() < this.config.repeatProbability);

    if (repeat) {
      const word = pick(this.rng, candidates);
      this.current = { word, band: this.bandOf.get(word)!, isOld: true, lag: index - this.lastShown.get(word)! };
    } else {
      const [band, pool] = remaining[randomInt(this.rng, remaining.length)];
      const word = pool.pop()!;
      this.bandOf.set(word, band);
      this.current = { word, band, isOld: false, lag: null };
    }
    return this.current;
  }

  answer(saidSeen: boolean, rtMs: number): VerbalTrial {
    const c = this.current;
    if (!c) throw new Error("answer : aucun mot affiché");
    const trial: VerbalTrial = {
      index: this.log.length, ...c, saidSeen, correct: saidSeen === c.isOld, rtMs: Math.round(rtMs),
    };
    this.log.push(trial);
    this.lastShown.set(c.word, trial.index);
    if (!trial.correct && this.livesLeft !== null) this.livesLeft--;
    this.current = null;
    return trial;
  }

  outcome(mainKey: "score" | "dPrime"): TestOutcome {
    const t = this.log;
    const count = (f: (x: VerbalTrial) => boolean) => t.filter(f).length;
    const sdt = signalDetection({
      hits: count((x) => x.isOld && x.saidSeen),
      misses: count((x) => x.isOld && !x.saidSeen),
      falseAlarms: count((x) => !x.isOld && x.saidSeen),
      correctRejections: count((x) => !x.isOld && !x.saidSeen),
    });

    const metrics: Record<string, number | null> = {
      score: this.score,
      trials: t.length,
      accuracy: ratio(this.score, t.length),
      dPrime: sdt.dPrime,
      criterion: sdt.criterion,
      hitRate: sdt.hitRate,
      falseAlarmRate: sdt.falseAlarmRate,
      rtMedian: median(t.map((x) => x.rtMs)),
    };
    // précision par tranche de fréquence (effet de fréquence des mots)
    for (const band of this.pools.keys()) {
      const inBand = t.filter((x) => x.band === band);
      metrics[`accuracy_${band}`] = ratio(inBand.filter((x) => x.correct).length, inBand.length);
    }
    // reconnaissance des mots déjà vus selon le délai (courbe d'oubli)
    for (const b of LAG_BUCKETS) {
      const old = t.filter((x) => x.isOld && x.lag !== null && x.lag >= b.min && x.lag <= b.max);
      metrics[b.key] = ratio(old.filter((x) => x.saidSeen).length, old.length);
    }
    return { mainScore: metrics[mainKey] ?? null, metrics, trials: [...t] };
  }
}
