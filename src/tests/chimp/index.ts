import type { TestDefinition } from "../../core/types";
import { startChimp } from "./view";

export const chimpTest: TestDefinition = {
  id: "chimp",
  name: "Chimp Test",
  summary: "Clique les chiffres dans l'ordre. Après le 1, ils se cachent tous.",
  instructions: [
    "Des chiffres apparaissent sur la grille. Clique le 1 : les autres se cachent.",
    "Clique ensuite les cases dans l'ordre 2, 3, 4… Chaque réussite ajoute un chiffre. 3 erreurs et c'est fini.",
  ],
  about: [
    "Inspiré d'une étude de l'université de Kyoto (Inoue et Matsuzawa, 2007) où de jeunes chimpanzés battaient des étudiants à cette tâche quand les chiffres disparaissaient très vite.",
    "Mesure la mémoire visuo-spatiale immédiate : retenir d'un coup d'œil où se trouve chaque chiffre.",
  ],
  icon: '<circle cx="12" cy="13" r="7"/><circle cx="4.5" cy="11" r="2.5"/><circle cx="19.5" cy="11" r="2.5"/><path d="M9.5 12h.01M14.5 12h.01M9.5 16c1.5 1 3.5 1 5 0"/>',
  category: "Mémoire",
  protocolVersion: 1,
  modes: [
    { id: "arcade", label: "Arcade", description: "Commence à 4 chiffres, 3 erreurs permises, comme Human Benchmark.", main: { key: "best", label: "Chiffres", decimals: 0, direction: "higher" } },
  ],
  metrics: [
    { key: "best", label: "Plus grand nombre de chiffres réussi", decimals: 0 },
    { key: "trials", label: "Essais", decimals: 0 },
    { key: "errors", label: "Erreurs", decimals: 0 },
  ],
  start: startChimp,
};
