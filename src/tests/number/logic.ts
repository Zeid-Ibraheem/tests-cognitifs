// Mémoire des nombres (empan de chiffres) : un nombre s'affiche quelques secondes, on le retape.
import { randomInt, type Rng } from "../../core/random";
import type { TestOutcome } from "../../core/types";
import { median } from "../../stats/descriptive";
import { SpanStaircase, type SpanRules } from "../shared/span";

export interface NumberConfig extends SpanRules {
  backward: boolean; // retaper à l'envers (plus exigeant pour la mémoire de travail)
}

export const NUMBER_CONFIGS: Record<string, NumberConfig> = {
  arcade: { startLength: 1, triesPerLength: 1, maxLength: 40, backward: false },
  standard: { startLength: 3, triesPerLength: 2, maxLength: 25, backward: false },
  backward: { startLength: 2, triesPerLength: 2, maxLength: 25, backward: true },
};

// temps d'affichage : 1 s + 0,6 s par chiffre
export function displayMs(length: number): number {
  return 1000 + 600 * length;
}

export interface NumberTrial {
  length: number;
  digits: string;
  answer: string;
  correct: boolean;
  rtMs: number;
}

export class NumberSession {
  private readonly staircase: SpanStaircase;
  private current: string | null = null;
  private readonly log: NumberTrial[] = [];

  constructor(private readonly config: NumberConfig, private readonly rng: Rng) {
    this.staircase = new SpanStaircase(config);
  }

  get isDone(): boolean {
    return this.staircase.isDone;
  }

  get level(): number {
    return this.staircase.length;
  }

  get backward(): boolean {
    return this.config.backward;
  }

  next(): { digits: string; displayMs: number } {
    if (this.current === null) {
      let d = String(1 + randomInt(this.rng, 9)); // pas de 0 en tête
      while (d.length < this.staircase.length) d += String(randomInt(this.rng, 10));
      this.current = d;
    }
    return { digits: this.current, displayMs: displayMs(this.current.length) };
  }

  expected(): string {
    const d = this.next().digits;
    return this.config.backward ? [...d].reverse().join("") : d;
  }

  answer(text: string, rtMs: number): boolean {
    const clean = text.replace(/\D/g, "");
    const correct = clean === this.expected();
    this.log.push({ length: this.current!.length, digits: this.current!, answer: clean, correct, rtMs: Math.round(rtMs) });
    this.current = null;
    this.staircase.record(correct);
    return correct;
  }

  outcome(): TestOutcome {
    return {
      mainScore: this.staircase.longest,
      metrics: {
        span: this.staircase.longest,
        trials: this.log.length,
        errors: this.log.filter((t) => !t.correct).length,
        rtMedian: median(this.log.map((t) => t.rtMs)),
      },
      trials: [...this.log],
    };
  }
}
