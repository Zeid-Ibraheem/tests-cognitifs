import type { TestDefinition } from "../../core/types";
import { startSequence } from "./view";

export const sequenceTest: TestDefinition = {
  id: "sequence",
  name: "Mémoire des séquences",
  summary: "Des cases s'allument dans un ordre. Refais-le, la suite s'allonge à chaque fois.",
  instructions: [
    "Regarde les cases s'allumer, puis clique-les dans le même ordre.",
    "Arcade : la même suite s'allonge d'une case à chaque niveau, une erreur et c'est fini.",
  ],
  about: [
    "Mesure ta mémoire de travail visuo-spatiale : retenir des positions et leur ordre. Le mode Standard suit la règle du test des blocs de Corsi, utilisé en neuropsychologie : une nouvelle suite à chaque essai, deux essais par longueur.",
    "Le score est ton empan : la plus longue suite refaite sans erreur. Chez l'adulte, il tourne souvent autour de 5 à 6 positions dans le test de Corsi.",
  ],
  icon: '<rect x="3.5" y="3.5" width="5" height="5" rx="1"/><rect x="9.5" y="3.5" width="5" height="5" rx="1"/><rect x="15.5" y="3.5" width="5" height="5" rx="1"/><rect x="3.5" y="9.5" width="5" height="5" rx="1"/><rect x="9.5" y="9.5" width="5" height="5" rx="1" fill="currentColor"/><rect x="15.5" y="9.5" width="5" height="5" rx="1"/><rect x="3.5" y="15.5" width="5" height="5" rx="1"/><rect x="9.5" y="15.5" width="5" height="5" rx="1"/><rect x="15.5" y="15.5" width="5" height="5" rx="1"/>',
  category: "Mémoire",
  protocolVersion: 1,
  modes: [
    { id: "arcade", label: "Arcade", description: "La suite s'allonge, une seule erreur, comme Human Benchmark.", main: { key: "span", label: "Niveau atteint", decimals: 0, direction: "higher" } },
    { id: "standard", label: "Standard", description: "Règle de Corsi : nouvelle suite à chaque essai, 2 essais par longueur.", main: { key: "span", label: "Empan", decimals: 0, direction: "higher" } },
  ],
  metrics: [
    { key: "span", label: "Plus longue suite réussie", decimals: 0 },
    { key: "trials", label: "Essais", decimals: 0 },
    { key: "errors", label: "Erreurs", decimals: 0 },
  ],
  start: startSequence,
};
