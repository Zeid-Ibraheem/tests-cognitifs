import { describe, expect, it } from "vitest";
import { createRng } from "../../core/random";
import { REACTION_CONFIGS, ReactionSession } from "./logic";

const cfg = REACTION_CONFIGS.quick;

function play(session: ReactionSession, rts: number[]) {
  let t = 0;
  for (const rt of rts) {
    t += session.beginTrial();
    session.stimulusShown(t);
    session.respond(t + rt);
    t += rt;
  }
}

describe("temps de réaction", () => {
  it("attente aléatoire dans les bornes, reproductible avec la même graine", () => {
    const a = new ReactionSession(cfg, createRng(42));
    const b = new ReactionSession(cfg, createRng(42));
    for (let i = 0; i < 50; i++) {
      const d = a.beginTrial();
      expect(d).toBeGreaterThanOrEqual(cfg.minDelayMs);
      expect(d).toBeLessThanOrEqual(cfg.maxDelayMs);
      expect(b.beginTrial()).toBe(d);
      a.respond(0);
      b.respond(0);
    }
  });

  it("réponse avant le signal = faux départ, essai non compté", () => {
    const s = new ReactionSession(cfg, createRng(1));
    s.beginTrial();
    expect(s.respond(500).kind).toBe("false-start");
    expect(s.validCount).toBe(0);
    expect(s.falseStarts).toBe(1);
  });

  it("réponse en moins de 100 ms = anticipation", () => {
    const s = new ReactionSession(cfg, createRng(1));
    s.beginTrial();
    s.stimulusShown(1000);
    expect(s.respond(1080).kind).toBe("false-start");
  });

  it("résultat : médiane et mesures", () => {
    const s = new ReactionSession(cfg, createRng(1));
    play(s, [250, 300, 200, 280, 260]);
    expect(s.isDone).toBe(true);
    const o = s.outcome();
    expect(o.mainScore).toBe(260);
    expect(o.metrics.best).toBe(200);
    expect(o.metrics.validTrials).toBe(5);
    expect(o.trials).toHaveLength(5);
  });

  it("garde-fou : s'arrête après trop de faux départs", () => {
    const s = new ReactionSession(cfg, createRng(1));
    for (let i = 0; i < cfg.maxFalseStarts; i++) {
      s.beginTrial();
      s.respond(0);
    }
    expect(s.isDone).toBe(true);
    expect(s.outcome().mainScore).toBeNull();
  });
});
