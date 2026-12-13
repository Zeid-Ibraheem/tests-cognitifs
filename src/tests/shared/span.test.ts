import { describe, expect, it } from "vitest";
import { SpanStaircase } from "./span";

describe("empan", () => {
  it("1 essai par longueur : une erreur termine", () => {
    const s = new SpanStaircase({ startLength: 1, triesPerLength: 1, maxLength: 10 });
    s.record(true); s.record(true); s.record(false);
    expect(s.isDone).toBe(true);
    expect(s.longest).toBe(2);
  });
  it("2 essais : une erreur puis une réussite continue", () => {
    const s = new SpanStaircase({ startLength: 3, triesPerLength: 2, maxLength: 10 });
    s.record(false); expect(s.isDone).toBe(false);
    s.record(true); expect(s.length).toBe(4);
    s.record(false); s.record(false);
    expect(s.isDone).toBe(true);
    expect(s.longest).toBe(3);
  });
  it("s'arrête à la longueur maximale", () => {
    const s = new SpanStaircase({ startLength: 1, triesPerLength: 1, maxLength: 2 });
    s.record(true); s.record(true);
    expect(s.isDone).toBe(true);
  });
});
