import type { TestDefinition } from "../../core/types";
import { startVisual } from "./view";

export const visualTest: TestDefinition = {
  id: "visual",
  name: "Mémoire visuelle",
  summary: "Des cases s'allument une seconde. Retrouve-les toutes, la grille grandit.",
  instructions: [
    "Des cases s'allument pendant une seconde, puis s'éteignent : clique-les toutes, dans n'importe quel ordre.",
    "3 erreurs dans un niveau te coûtent une vie. Tu as 3 vies.",
  ],
  about: [
    "Mesure ta mémoire visuelle à court terme : garder en tête une image entière, pas une suite. Au niveau n, il y a n + 2 cases à retenir.",
  ],
  icon: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  category: "Mémoire",
  protocolVersion: 1,
  modes: [
    { id: "arcade", label: "Arcade", description: "3 vies, comme Human Benchmark.", main: { key: "level", label: "Niveau", decimals: 0, direction: "higher" } },
  ],
  metrics: [
    { key: "level", label: "Niveau atteint", decimals: 0 },
    { key: "maxTiles", label: "Cases retenues au mieux", decimals: 0 },
    { key: "livesLost", label: "Vies perdues", decimals: 0 },
    { key: "mistakes", label: "Erreurs au total", decimals: 0 },
  ],
  start: startVisual,
};
