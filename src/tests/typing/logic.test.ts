import { describe, expect, it } from "vitest";
import { createRng } from "../../core/random";
import { TypingSession } from "./logic";
import { TEXTS } from "./texts";

describe("vitesse de frappe", () => {
  it("frappe parfaite : 100 %, mots par minute exacts", () => {
    const s = new TypingSession(createRng(1), ["abcde fghij"]); // 11 caractères
    let v = "";
    for (const ch of "abcde fghij") {
      v += ch;
      s.update(v, v.length === 1 ? 0 : (v.length - 1) * 1000);
    }
    expect(s.isDone).toBe(true);
    const o = s.outcome();
    expect(o.metrics.accuracy).toBe(1);
    expect(o.mainScore).toBe(13); // 11/5 mots en 10 s → 13,2 mots/min
  });
  it("erreur corrigée : comptée dans la précision, pas dans la vitesse", () => {
    const s = new TypingSession(createRng(1), ["abc"]);
    s.update("x", 0);
    s.update("", 100);
    s.update("a", 200);
    s.update("ab", 300);
    s.update("abc", 400);
    const o = s.outcome();
    expect(o.metrics.errors).toBe(1);
    expect(o.metrics.accuracy).toBeCloseTo(0.75);
  });
  it("textes : assez longs, sans double espace", () => {
    for (const t of TEXTS) {
      expect(t.length).toBeGreaterThan(120);
      expect(t).not.toMatch(/ {2}/);
    }
  });
});
