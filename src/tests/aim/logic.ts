// Aim Trainer : toucher des cibles le plus vite possible.
// En plus du temps moyen : le débit de la loi de Fitts (bits/s), qui tient compte de la distance
// et de la taille de la cible (ID = log2(D/W + 1), débit = ID / temps). Plus c'est haut, mieux c'est.
import { uniform, type Rng } from "../../core/random";
import type { TestOutcome } from "../../core/types";
import { mean, median, standardDeviation } from "../../stats/descriptive";

export interface AimConfig {
  targets: number; // cibles chronométrées (après la cible de départ)
  radius: number; // rayon en px CSS
}

export const AIM_CONFIGS: Record<string, AimConfig> = {
  standard: { targets: 30, radius: 38 },
};

export interface Point {
  x: number;
  y: number;
}

export interface AimTrial {
  index: number;
  timeMs: number;
  distance: number;
  difficulty: number; // ID de Fitts, en bits
  misses: number; // clics à côté avant de toucher
}

export class AimSession {
  private target: Point | null = null;
  private previous: Point | null = null; // dernière cible touchée
  private lastHitAt: number | null = null;
  private missesSinceHit = 0;
  private totalMisses = 0;
  private readonly log: AimTrial[] = [];

  constructor(private readonly config: AimConfig, private readonly rng: Rng, private readonly field: { width: number; height: number }) {}

  get radius(): number {
    return this.config.radius;
  }

  get remaining(): number {
    return this.config.targets - this.log.length;
  }

  get started(): boolean {
    return this.lastHitAt !== null;
  }

  get isDone(): boolean {
    return this.log.length >= this.config.targets;
  }

  // nouvelle cible, assez loin de la précédente
  nextTarget(): Point {
    const r = this.config.radius;
    const prev = this.target;
    let p: Point;
    let tries = 0;
    do {
      p = { x: uniform(this.rng, r, Math.max(r, this.field.width - r)), y: uniform(this.rng, r, Math.max(r, this.field.height - r)) };
    } while (prev && Math.hypot(p.x - prev.x, p.y - prev.y) < 3 * r && ++tries < 50);
    this.target = p;
    return p;
  }

  // clic à (x, y) : touché ou non
  click(point: Point, now: number): "hit" | "miss" {
    const t = this.target;
    if (!t || Math.hypot(point.x - t.x, point.y - t.y) > this.config.radius) {
      if (this.started) {
        this.missesSinceHit++;
        this.totalMisses++;
      }
      return "miss";
    }
    if (this.lastHitAt !== null) {
      const prev = this.previous!;
      const distance = Math.hypot(t.x - prev.x, t.y - prev.y);
      this.log.push({
        index: this.log.length,
        timeMs: Math.round(now - this.lastHitAt),
        distance: Math.round(distance),
        difficulty: Math.log2(distance / (2 * this.config.radius) + 1),
        misses: this.missesSinceHit,
      });
    }
    this.previous = t;
    this.lastHitAt = now;
    this.missesSinceHit = 0;
    return "hit";
  }

  outcome(): TestOutcome {
    const times = this.log.map((t) => t.timeMs);
    const throughputs = this.log.filter((t) => t.timeMs > 0).map((t) => t.difficulty / (t.timeMs / 1000));
    const clicks = this.log.length + this.totalMisses;
    const avg = mean(times);
    return {
      mainScore: avg === null ? null : Math.round(avg),
      metrics: {
        mean: avg,
        median: median(times),
        sd: standardDeviation(times),
        throughput: mean(throughputs),
        misses: this.totalMisses,
        accuracy: clicks === 0 ? null : this.log.length / clicks,
      },
      trials: [...this.log],
    };
  }
}
