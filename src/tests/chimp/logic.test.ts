import { describe, expect, it } from "vitest";
import { createRng } from "../../core/random";
import { CHIMP_CONFIGS, ChimpSession } from "./logic";

describe("Chimp Test", () => {
  it("bon ordre : niveau suivant avec un chiffre de plus", () => {
    const s = new ChimpSession(CHIMP_CONFIGS.arcade, createRng(1));
    const pos = s.layout(0);
    expect(new Set(pos).size).toBe(4);
    pos.forEach((cell, i) => expect(s.click(cell, 100)).toBe(i < 3 ? "continue" : "level-complete"));
    expect(s.level).toBe(5);
  });
  it("mauvais ordre : un essai perdu, 3 = fin", () => {
    const s = new ChimpSession(CHIMP_CONFIGS.arcade, createRng(2));
    for (let k = 0; k < 3; k++) {
      const pos = s.layout(0);
      expect(s.click(pos[1], 10)).toBe(k < 2 ? "strike" : "game-over");
    }
    expect(s.isDone).toBe(true);
    expect(s.outcome().mainScore).toBe(0);
  });
  it("case vide ou déjà faite : ignorée", () => {
    const s = new ChimpSession(CHIMP_CONFIGS.arcade, createRng(3));
    const pos = s.layout(0);
    const empty = [...Array(40).keys()].find((c) => !pos.includes(c))!;
    expect(s.click(empty, 1)).toBe("ignored");
    s.click(pos[0], 1);
    expect(s.click(pos[0], 1)).toBe("ignored");
  });
});
