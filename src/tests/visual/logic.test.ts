import { describe, expect, it } from "vitest";
import { createRng } from "../../core/random";
import { sideFor, VISUAL_CONFIGS, VisualSession } from "./logic";

describe("mémoire visuelle", () => {
  it("niveau 1 : 3 cases sur une grille 3 × 3, la grille grandit", () => {
    const s = new VisualSession(VISUAL_CONFIGS.arcade, createRng(1));
    const b = s.newBoard();
    expect(b.side).toBe(3);
    expect(b.targets).toHaveLength(3);
    expect(sideFor(12, 7)).toBeGreaterThan(4);
  });
  it("toutes les cases trouvées : niveau suivant", () => {
    const s = new VisualSession(VISUAL_CONFIGS.arcade, createRng(2));
    const { targets } = s.newBoard();
    const results = targets.map((t) => s.click(t));
    expect(results.at(-1)).toBe("level-complete");
    expect(s.level).toBe(2);
  });
  it("3 erreurs = une vie perdue, 3 vies = fin", () => {
    const s = new VisualSession(VISUAL_CONFIGS.arcade, createRng(3));
    for (let life = 0; life < 3; life++) {
      const { side, targets } = s.newBoard();
      const wrong = [...Array(side * side).keys()].filter((c) => !targets.includes(c));
      expect(s.click(wrong[0])).toBe("miss");
      expect(s.click(wrong[0])).toBe("ignored");
      s.click(wrong[1]);
      expect(s.click(wrong[2])).toBe(life < 2 ? "life-lost" : "game-over");
    }
    expect(s.isDone).toBe(true);
  });
});
