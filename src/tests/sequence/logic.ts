// Mémoire des séquences (proche du test des blocs de Corsi) : des cases s'allument dans un ordre, on le refait.
import { randomInt, type Rng } from "../../core/random";
import type { TestOutcome } from "../../core/types";
import { SpanStaircase, type SpanRules } from "../shared/span";

export interface SequenceConfig extends SpanRules {
  side: number; // grille side × side
  extend: boolean; // true = la même suite s'allonge (Human Benchmark), false = nouvelle suite à chaque essai (Corsi)
}

export const SEQUENCE_CONFIGS: Record<string, SequenceConfig> = {
  arcade: { side: 3, startLength: 1, triesPerLength: 1, maxLength: 50, extend: true },
  standard: { side: 3, startLength: 2, triesPerLength: 2, maxLength: 20, extend: false },
};

export interface SequenceTrial {
  length: number;
  sequence: number[];
  response: number[];
  correct: boolean;
}

export type PressResult = "continue" | "correct" | "wrong";

export class SequenceSession {
  private readonly staircase: SpanStaircase;
  private current: number[] = [];
  private response: number[] = [];
  private readonly log: SequenceTrial[] = [];

  constructor(private readonly config: SequenceConfig, private readonly rng: Rng) {
    this.staircase = new SpanStaircase(config);
  }

  get isDone(): boolean {
    return this.staircase.isDone;
  }

  get level(): number {
    return this.staircase.length;
  }

  get tiles(): number {
    return this.config.side * this.config.side;
  }

  // suite à mémoriser pour l'essai en cours (jamais deux fois la même case de suite)
  sequence(): number[] {
    if (this.current.length !== this.staircase.length) {
      if (!this.config.extend) this.current = [];
      while (this.current.length < this.staircase.length) {
        let tile: number;
        do tile = randomInt(this.rng, this.tiles);
        while (tile === this.current.at(-1));
        this.current.push(tile);
      }
    }
    return [...this.current];
  }

  press(tile: number): PressResult {
    const target = this.sequence();
    this.response.push(tile);
    const i = this.response.length - 1;
    if (tile !== target[i]) return this.close(false);
    return this.response.length === target.length ? this.close(true) : "continue";
  }

  private close(correct: boolean): PressResult {
    const target = this.sequence();
    this.log.push({ length: target.length, sequence: target, response: this.response, correct });
    this.response = [];
    this.staircase.record(correct);
    if (!correct && !this.config.extend) this.current = []; // nouvel essai, nouvelle suite
    return correct ? "correct" : "wrong";
  }

  outcome(): TestOutcome {
    return {
      mainScore: this.staircase.longest,
      metrics: {
        span: this.staircase.longest,
        trials: this.log.length,
        errors: this.log.filter((t) => !t.correct).length,
      },
      trials: [...this.log],
    };
  }
}
