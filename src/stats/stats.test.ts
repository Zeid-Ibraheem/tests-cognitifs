import { describe, expect, it } from "vitest";
import { compareToHistory } from "./history";
import { mean, median, percentileRank, quantile, rollingMedian, standardDeviation } from "./descriptive";
import { inverseNormal } from "./normal";
import { signalDetection } from "./sdt";

describe("statistiques descriptives", () => {
  it("liste vide → null", () => {
    expect(mean([])).toBeNull();
    expect(median([])).toBeNull();
    expect(standardDeviation([5])).toBeNull();
  });
  it("valeurs connues", () => {
    expect(mean([1, 2, 3, 4])).toBe(2.5);
    expect(median([5, 1, 3])).toBe(3);
    expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(quantile([1, 2, 3, 4, 5], 0.9)).toBeCloseTo(4.6);
    expect(standardDeviation([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2.138, 3);
  });
  it("médiane glissante", () => {
    expect(rollingMedian([1, 9, 2, 8], 3)).toEqual([1, 5, 2, 8]);
  });
  it("rang dans l'historique", () => {
    expect(percentileRank(300, [250, 280, 320, 350], false)).toBe(0.5);
    expect(percentileRank(10, [5, 10, 15], true)).toBeCloseTo(0.5);
  });
});

describe("loi normale inverse", () => {
  it("valeurs de table", () => {
    expect(inverseNormal(0.5)).toBeCloseTo(0, 9);
    expect(inverseNormal(0.975)).toBeCloseTo(1.959964, 5);
    expect(inverseNormal(0.01)).toBeCloseTo(-2.326348, 5);
  });
  it("refuse 0 et 1", () => {
    expect(() => inverseNormal(0)).toThrow(RangeError);
    expect(() => inverseNormal(1)).toThrow(RangeError);
  });
});

describe("détection du signal", () => {
  it("hasard → d′ proche de 0", () => {
    const r = signalDetection({ hits: 25, misses: 25, falseAlarms: 25, correctRejections: 25 });
    expect(r.dPrime).toBeCloseTo(0, 9);
    expect(r.criterion).toBeCloseTo(0, 9);
  });
  it("score parfait → d′ fini grâce à la correction", () => {
    const r = signalDetection({ hits: 50, misses: 0, falseAlarms: 0, correctRejections: 50 });
    expect(r.dPrime).toBeGreaterThan(4);
    expect(Number.isFinite(r.dPrime!)).toBe(true);
  });
  it("biais « vu » → critère négatif", () => {
    const r = signalDetection({ hits: 45, misses: 5, falseAlarms: 20, correctRejections: 30 });
    expect(r.criterion!).toBeLessThan(0);
  });
  it("pas de mot répété → d′ indéfini", () => {
    expect(signalDetection({ hits: 0, misses: 0, falseAlarms: 1, correctRejections: 3 }).dPrime).toBeNull();
  });
});


describe("comparaison à l'historique", () => {
  it("record personnel quand plus bas est mieux", () => {
    const c = compareToHistory(240, [260, 255, 270], "lower");
    expect(c.isPersonalBest).toBe(true);
    expect(c.best).toBe(255);
    expect(c.rank).toBe(1);
    expect(c.reliable).toBe(false);
  });
  it("premier résultat : pas de record, pas de rang", () => {
    const c = compareToHistory(2.1, [], "higher");
    expect(c.isPersonalBest).toBe(false);
    expect(c.rank).toBeNull();
  });
});
