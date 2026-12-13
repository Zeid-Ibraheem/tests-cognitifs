import type { TestDefinition } from "../../core/types";
import { startNumber } from "./view";

export const numberTest: TestDefinition = {
  id: "number",
  name: "Mémoire des nombres",
  summary: "Retiens le nombre affiché, puis retape-le. Un chiffre de plus à chaque niveau.",
  instructions: [
    "Un nombre s'affiche quelques secondes (1 s + 0,6 s par chiffre), puis disparaît.",
    "Retape-le et valide avec Entrée. Chaque réussite ajoute un chiffre.",
  ],
  about: [
    "Mesure ton empan de chiffres, un classique des tests de mémoire à court terme. La plupart des adultes retiennent autour de 7 chiffres, avec des écarts de plus ou moins 2.",
    "Le mode « À l'envers » demande de retaper les chiffres dans l'ordre inverse : il sollicite davantage la mémoire de travail (manipuler l'information, pas seulement la garder), et l'empan y est en général plus court d'un ou deux chiffres.",
  ],
  icon: '<path d="M9.5 3 7.5 21M16.5 3l-2 18M4 8.5h17M3 15.5h17"/>',
  category: "Mémoire",
  protocolVersion: 1,
  modes: [
    { id: "arcade", label: "Arcade", description: "Commence à 1 chiffre, une seule erreur, comme Human Benchmark.", main: { key: "span", label: "Chiffres retenus", decimals: 0, direction: "higher" } },
    { id: "standard", label: "Standard", description: "Commence à 3 chiffres, 2 essais par longueur.", main: { key: "span", label: "Empan", decimals: 0, direction: "higher" } },
    { id: "backward", label: "À l'envers", description: "Retape les chiffres à l'envers, 2 essais par longueur.", main: { key: "span", label: "Empan à l'envers", decimals: 0, direction: "higher" } },
  ],
  metrics: [
    { key: "span", label: "Plus long nombre réussi", unit: "chiffres", decimals: 0 },
    { key: "trials", label: "Essais", decimals: 0 },
    { key: "errors", label: "Erreurs", decimals: 0 },
    { key: "rtMedian", label: "Temps de réponse médian", unit: "ms", decimals: 0 },
  ],
  start: startNumber,
};
