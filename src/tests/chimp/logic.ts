// Chimp Test : des chiffres placés sur une grille ; au premier clic ils se cachent, on clique dans l'ordre.
import { shuffled, type Rng } from "../../core/random";
import type { TestOutcome } from "../../core/types";

export interface ChimpConfig {
  start: number;
  strikes: number; // erreurs permises au total
  cols: number;
  rows: number;
}

export const CHIMP_CONFIGS: Record<string, ChimpConfig> = {
  arcade: { start: 4, strikes: 3, cols: 8, rows: 5 },
};

export interface ChimpTrial {
  count: number;
  correct: boolean;
  clicks: number; // bons clics avant la fin ou l'erreur
  durationMs: number;
}

export type ChimpClick = "continue" | "level-complete" | "strike" | "game-over" | "ignored";

export class ChimpSession {
  private count: number;
  private strikesLeft: number;
  private best = 0;
  private positions: number[] = []; // positions[i] = case du chiffre i + 1
  private nextIndex = 0;
  private startedAt = 0;
  private readonly log: ChimpTrial[] = [];

  constructor(private readonly config: ChimpConfig, private readonly rng: Rng) {
    this.count = config.start;
    this.strikesLeft = config.strikes;
  }

  get level(): number {
    return this.count;
  }

  get strikes(): number {
    return this.strikesLeft;
  }

  get isDone(): boolean {
    return this.strikesLeft <= 0 || this.count > this.config.cols * this.config.rows;
  }

  get hidden(): boolean {
    return this.nextIndex > 0; // les chiffres se cachent après le 1
  }

  // nouvelle disposition : case de chaque chiffre
  layout(now: number): number[] {
    const cells = shuffled(this.rng, Array.from({ length: this.config.cols * this.config.rows }, (_, i) => i));
    this.positions = cells.slice(0, this.count);
    this.nextIndex = 0;
    this.startedAt = now;
    return [...this.positions];
  }

  click(cell: number, now: number): ChimpClick {
    const idx = this.positions.indexOf(cell);
    if (idx === -1 || idx < this.nextIndex) return "ignored"; // case vide ou déjà faite
    if (idx !== this.nextIndex) {
      this.log.push({ count: this.count, correct: false, clicks: this.nextIndex, durationMs: Math.round(now - this.startedAt) });
      this.strikesLeft--;
      return this.strikesLeft <= 0 ? "game-over" : "strike";
    }
    this.nextIndex++;
    if (this.nextIndex < this.count) return "continue";
    this.log.push({ count: this.count, correct: true, clicks: this.count, durationMs: Math.round(now - this.startedAt) });
    this.best = Math.max(this.best, this.count);
    this.count++;
    return "level-complete";
  }

  outcome(): TestOutcome {
    return {
      mainScore: this.best,
      metrics: { best: this.best, trials: this.log.length, errors: this.log.filter((t) => !t.correct).length },
      trials: [...this.log],
    };
  }
}
