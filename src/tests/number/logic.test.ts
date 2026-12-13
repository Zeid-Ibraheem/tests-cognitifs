import { describe, expect, it } from "vitest";
import { createRng } from "../../core/random";
import { displayMs, NUMBER_CONFIGS, NumberSession } from "./logic";

describe("mémoire des nombres", () => {
  it("longueur qui augmente, pas de 0 en tête", () => {
    const s = new NumberSession(NUMBER_CONFIGS.arcade, createRng(1));
    for (let n = 1; n <= 8; n++) {
      const { digits } = s.next();
      expect(digits).toHaveLength(n);
      expect(digits[0]).not.toBe("0");
      expect(s.answer(digits, 1000)).toBe(true);
    }
    expect(s.level).toBe(9);
  });
  it("à l'envers : il faut retaper inversé", () => {
    const s = new NumberSession(NUMBER_CONFIGS.backward, createRng(2));
    const { digits } = s.next();
    expect(s.answer([...digits].reverse().join(""), 1)).toBe(true);
  });
  it("ignore espaces et séparateurs dans la réponse", () => {
    const s = new NumberSession(NUMBER_CONFIGS.standard, createRng(3));
    const { digits } = s.next();
    expect(s.answer(digits.split("").join(" "), 1)).toBe(true);
  });
  it("arcade : une erreur termine", () => {
    const s = new NumberSession(NUMBER_CONFIGS.arcade, createRng(4));
    s.answer(s.next().digits, 1);
    s.answer("0", 1);
    expect(s.isDone).toBe(true);
    expect(s.outcome().mainScore).toBe(1);
  });
  it("temps d'affichage", () => {
    expect(displayMs(5)).toBe(4000);
  });
});
