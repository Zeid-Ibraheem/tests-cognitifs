import { describe, expect, it } from "vitest";
import { createRng } from "../../core/random";
import { SEQUENCE_CONFIGS, SequenceSession } from "./logic";

function playLevel(s: SequenceSession, wrongAt = -1) {
  const seq = s.sequence();
  for (let i = 0; i < seq.length; i++) {
    const r = s.press(i === wrongAt ? (seq[i] + 1) % s.tiles : seq[i]);
    if (r !== "continue") return r;
  }
  return "continue";
}

describe("mémoire des séquences", () => {
  it("arcade : la même suite s'allonge d'une case", () => {
    const s = new SequenceSession(SEQUENCE_CONFIGS.arcade, createRng(1));
    const a = s.sequence();
    expect(playLevel(s)).toBe("correct");
    const b = s.sequence();
    expect(b.slice(0, a.length)).toEqual(a);
    expect(b).toHaveLength(a.length + 1);
  });
  it("jamais deux fois la même case de suite", () => {
    const s = new SequenceSession(SEQUENCE_CONFIGS.arcade, createRng(5));
    for (let i = 0; i < 30; i++) playLevel(s);
    const seq = s.sequence();
    for (let i = 1; i < seq.length; i++) expect(seq[i]).not.toBe(seq[i - 1]);
  });
  it("arcade : une erreur termine, score = dernière suite réussie", () => {
    const s = new SequenceSession(SEQUENCE_CONFIGS.arcade, createRng(2));
    playLevel(s); playLevel(s); playLevel(s);
    expect(playLevel(s, 2)).toBe("wrong");
    expect(s.isDone).toBe(true);
    expect(s.outcome().mainScore).toBe(3);
  });
  it("standard : nouvelle suite après une erreur, 2 essais", () => {
    const s = new SequenceSession(SEQUENCE_CONFIGS.standard, createRng(3));
    const first = s.sequence();
    playLevel(s, 0);
    expect(s.isDone).toBe(false);
    expect(s.sequence()).toHaveLength(first.length);
  });
});
