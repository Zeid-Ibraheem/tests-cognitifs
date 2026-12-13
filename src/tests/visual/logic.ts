// Mémoire visuelle : des cases s'allument quelques instants, on les retrouve.
// Niveau n : n + 2 cases à retenir, grille qui grandit. 3 erreurs dans un niveau = une vie perdue (3 vies).
import { shuffled, type Rng } from "../../core/random";
import type { TestOutcome } from "../../core/types";

export interface VisualConfig {
  lives: number;
  mistakesPerLife: number;
  maxSide: number;
}

export const VISUAL_CONFIGS: Record<string, VisualConfig> = {
  arcade: { lives: 3, mistakesPerLife: 3, maxSide: 7 },
};

export function sideFor(tiles: number, maxSide: number): number {
  let side = 3;
  while (side < maxSide && tiles > side * side * 0.45) side++;
  return side;
}

export interface VisualTrial {
  level: number;
  tiles: number;
  side: number;
  mistakes: number;
  passed: boolean;
}

export type VisualClick = "hit" | "miss" | "ignored" | "level-complete" | "life-lost" | "game-over";

export class VisualSession {
  private levelNumber = 1;
  private livesLeft: number;
  private targets = new Set<number>();
  private found = new Set<number>();
  private wrong = new Set<number>();
  private currentSide = 3;
  private readonly log: VisualTrial[] = [];

  constructor(private readonly config: VisualConfig, private readonly rng: Rng) {
    this.livesLeft = config.lives;
  }

  get level(): number {
    return this.levelNumber;
  }

  get lives(): number {
    return this.livesLeft;
  }

  get isDone(): boolean {
    return this.livesLeft <= 0;
  }

  get tileCount(): number {
    return Math.min(this.levelNumber + 2, Math.floor(this.config.maxSide ** 2 * 0.6));
  }

  newBoard(): { side: number; targets: number[] } {
    this.currentSide = sideFor(this.tileCount, this.config.maxSide);
    const cells = Array.from({ length: this.currentSide ** 2 }, (_, i) => i);
    this.targets = new Set(shuffled(this.rng, cells).slice(0, this.tileCount));
    this.found.clear();
    this.wrong.clear();
    return { side: this.currentSide, targets: [...this.targets] };
  }

  click(cell: number): VisualClick {
    if (this.found.has(cell) || this.wrong.has(cell)) return "ignored";
    if (this.targets.has(cell)) {
      this.found.add(cell);
      if (this.found.size < this.targets.size) return "hit";
      this.close(true);
      this.levelNumber++;
      return "level-complete";
    }
    this.wrong.add(cell);
    if (this.wrong.size < this.config.mistakesPerLife) return "miss";
    this.close(false);
    this.livesLeft--;
    return this.livesLeft <= 0 ? "game-over" : "life-lost";
  }

  private close(passed: boolean): void {
    this.log.push({ level: this.levelNumber, tiles: this.targets.size, side: this.currentSide, mistakes: this.wrong.size, passed });
  }

  outcome(): TestOutcome {
    const passed = this.log.filter((t) => t.passed);
    const best = passed.length ? Math.max(...passed.map((t) => t.level)) : 0;
    return {
      mainScore: best,
      metrics: {
        level: best,
        maxTiles: passed.length ? Math.max(...passed.map((t) => t.tiles)) : 0,
        livesLost: this.log.filter((t) => !t.passed).length,
        mistakes: this.log.reduce((s, t) => s + t.mistakes, 0),
      },
      trials: [...this.log],
    };
  }
}
