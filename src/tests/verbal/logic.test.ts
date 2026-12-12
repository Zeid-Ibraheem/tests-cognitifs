import { describe, expect, it } from "vitest";
import { createRng } from "../../core/random";
import { VERBAL_CONFIGS, VerbalSession, type WordBand } from "./logic";
import bank from "./mots-fr.json";

const bands = bank.tranches as WordBand[];

// joueur parfait : se souvient de tout
function playPerfect(s: VerbalSession, max = 10_000) {
  const seen = new Set<string>();
  for (let i = 0; i < max && !s.isDone; i++) {
    const { word } = s.next();
    s.answer(seen.has(word), 800);
    seen.add(word);
  }
}

describe("mémoire verbale", () => {
  it("liste de mots : trois tranches bien remplies, sans doublon", () => {
    expect(bands.map((b) => b.id)).toEqual(["frequent", "moyen", "rare"]);
    const all = bands.flatMap((b) => b.mots);
    expect(all.length).toBeGreaterThan(5000);
    expect(new Set(all).size).toBe(all.length);
  });

  it("vu / nouveau toujours exact, délai cohérent", () => {
    const s = new VerbalSession(bands, VERBAL_CONFIGS.standard, createRng(7));
    const lastIndex = new Map<string, number>();
    for (let i = 0; i < 120; i++) {
      const c = s.next();
      expect(c.isOld).toBe(lastIndex.has(c.word));
      if (c.isOld) expect(c.lag).toBe(i - lastIndex.get(c.word)!);
      if (i < 3) expect(c.isOld).toBe(false); // échauffement
      s.answer(c.isOld, 500);
      lastIndex.set(c.word, i);
    }
    expect(s.isDone).toBe(true);
  });

  it("jamais deux fois le même mot de suite", () => {
    const s = new VerbalSession(bands, VERBAL_CONFIGS.standard, createRng(3));
    let prev = "";
    while (!s.isDone) {
      const { word } = s.next();
      expect(word).not.toBe(prev);
      s.answer(false, 500);
      prev = word;
    }
  });

  it("environ la moitié de mots répétés", () => {
    const s = new VerbalSession(bands, VERBAL_CONFIGS.standard, createRng(11));
    playPerfect(s);
    const o = s.outcome("dPrime");
    const old = (o.trials as { isOld: boolean }[]).filter((t) => t.isOld).length;
    expect(old / 120).toBeGreaterThan(0.35);
    expect(old / 120).toBeLessThan(0.6);
  });

  it("joueur parfait : d′ élevé, précision 100 %", () => {
    const s = new VerbalSession(bands, VERBAL_CONFIGS.standard, createRng(5));
    playPerfect(s);
    const o = s.outcome("dPrime");
    expect(o.metrics.accuracy).toBe(1);
    expect(o.mainScore!).toBeGreaterThan(3.5);
  });

  it("arcade : 3 erreurs et c'est fini", () => {
    const s = new VerbalSession(bands, VERBAL_CONFIGS.arcade, createRng(2));
    let mistakes = 0;
    while (!s.isDone) {
      const c = s.next();
      const wrong = !s.answer(!c.isOld, 500).correct;
      if (wrong) mistakes++;
    }
    expect(mistakes).toBe(3);
    expect(s.lives).toBe(0);
  });

  it("même graine = même suite de mots", () => {
    const a = new VerbalSession(bands, VERBAL_CONFIGS.standard, createRng(99));
    const b = new VerbalSession(bands, VERBAL_CONFIGS.standard, createRng(99));
    for (let i = 0; i < 50; i++) {
      expect(b.next().word).toBe(a.next().word);
      a.answer(true, 1);
      b.answer(true, 1);
    }
  });
});
