import { describe, expect, it } from "vitest";
import { createRng } from "../../core/random";
import { AIM_CONFIGS, AimSession } from "./logic";

const field = { width: 800, height: 500 };

describe("Aim Trainer", () => {
  it("cibles dans le terrain et loin de la précédente", () => {
    const s = new AimSession(AIM_CONFIGS.standard, createRng(1), field);
    let prev = s.nextTarget();
    for (let i = 0; i < 200; i++) {
      const p = s.nextTarget();
      expect(p.x).toBeGreaterThanOrEqual(s.radius);
      expect(p.y).toBeLessThanOrEqual(field.height - s.radius);
      expect(Math.hypot(p.x - prev.x, p.y - prev.y)).toBeGreaterThanOrEqual(3 * s.radius - 1e-9);
      prev = p;
    }
  });
  it("la première cible lance le chrono, 30 cibles ensuite", () => {
    const s = new AimSession(AIM_CONFIGS.standard, createRng(2), field);
    let t = 0;
    let p = s.nextTarget();
    expect(s.click({ x: 0, y: 0 }, t)).toBe("miss"); // raté avant le départ : non compté
    s.click(p, t);
    while (!s.isDone) {
      p = s.nextTarget();
      t += 500;
      expect(s.click(p, t)).toBe("hit");
    }
    const o = s.outcome();
    expect(o.mainScore).toBe(500);
    expect(o.metrics.misses).toBe(0);
    expect(o.metrics.throughput!).toBeGreaterThan(0);
  });
  it("clic à côté compté après le départ", () => {
    const s = new AimSession(AIM_CONFIGS.standard, createRng(3), field);
    s.click(s.nextTarget(), 0);
    const p = s.nextTarget();
    s.click({ x: p.x + 100, y: p.y }, 50);
    s.click(p, 300);
    expect(s.outcome().metrics.misses).toBe(1);
  });
});
