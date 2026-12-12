// Temps de réaction simple : logique pure (aucun affichage), testable sans navigateur.
import { uniform, type Rng } from "../../core/random";
import type { TestOutcome } from "../../core/types";
import { max, mean, median, min, quantile, standardDeviation } from "../../stats/descriptive";

export interface ReactionConfig {
  trials: number; // essais valides à obtenir
  minDelayMs: number; // attente aléatoire avant le signal
  maxDelayMs: number;
  anticipationMs: number; // réponse plus rapide = anticipation, comptée comme faux départ
  maxFalseStarts: number; // garde-fou : on arrête si on ne fait qu'anticiper
}

export const REACTION_CONFIGS: Record<string, ReactionConfig> = {
  quick: { trials: 5, minDelayMs: 2000, maxDelayMs: 5000, anticipationMs: 100, maxFalseStarts: 10 },
  standard: { trials: 20, minDelayMs: 2000, maxDelayMs: 5000, anticipationMs: 100, maxFalseStarts: 20 },
};

export interface ReactionTrial {
  index: number;
  delayMs: number;
  rtMs: number | null; // null = faux départ
  falseStart: boolean;
}

export type ResponseResult =
  | { kind: "false-start"; rtMs: number | null } // rtMs = valeur si anticipation après le signal
  | { kind: "valid"; rtMs: number };

export class ReactionSession {
  private readonly trialsLog: ReactionTrial[] = [];
  private delayMs = 0;
  private stimulusAt: number | null = null;
  private waiting = false;

  constructor(private readonly config: ReactionConfig, private readonly rng: Rng) {}

  get validCount(): number {
    return this.trialsLog.filter((t) => !t.falseStart).length;
  }

  get falseStarts(): number {
    return this.trialsLog.filter((t) => t.falseStart).length;
  }

  get isDone(): boolean {
    return this.validCount >= this.config.trials || this.falseStarts >= this.config.maxFalseStarts;
  }

  get progress(): string {
    return `${Math.min(this.validCount + 1, this.config.trials)} / ${this.config.trials}`;
  }

  // nouvel essai : renvoie l'attente avant le signal
  beginTrial(): number {
    this.delayMs = Math.round(uniform(this.rng, this.config.minDelayMs, this.config.maxDelayMs));
    this.stimulusAt = null;
    this.waiting = true;
    return this.delayMs;
  }

  stimulusShown(at: number): void {
    this.stimulusAt = at;
  }

  respond(at: number): ResponseResult {
    if (!this.waiting) throw new Error("respond : aucun essai en cours");
    this.waiting = false;
    const rt = this.stimulusAt === null ? null : at - this.stimulusAt;
    const falseStart = rt === null || rt < this.config.anticipationMs;
    this.trialsLog.push({
      index: this.trialsLog.length,
      delayMs: this.delayMs,
      rtMs: falseStart ? null : Math.round(rt),
      falseStart,
    });
    return falseStart ? { kind: "false-start", rtMs: rt } : { kind: "valid", rtMs: rt };
  }

  outcome(): TestOutcome {
    const rts = this.trialsLog.filter((t) => !t.falseStart).map((t) => t.rtMs!);
    const med = median(rts);
    return {
      mainScore: med === null ? null : Math.round(med),
      metrics: {
        median: med,
        mean: mean(rts),
        sd: standardDeviation(rts),
        best: min(rts),
        worst: max(rts),
        slowest10: quantile(rts, 0.9), // 10 % les plus lents : sensible à la fatigue
        validTrials: rts.length,
        falseStarts: this.falseStarts,
      },
      trials: [...this.trialsLog],
    };
  }
}
