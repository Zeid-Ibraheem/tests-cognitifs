import type { TestDefinition } from "../../core/types";
import { startReaction } from "./view";

export const reactionTest: TestDefinition = {
  id: "reaction",
  name: "Temps de réaction",
  summary: "Réagis dès que l'écran passe au vert.",
  instructions: [
    "L'écran est rouge : attends.",
    "Dès qu'il passe au vert, clique, touche l'écran ou appuie sur Espace.",
    "Une réponse avant le vert, ou en moins de 100 ms, est un faux départ : l'essai est refait.",
  ],
  category: "Réflexes",
  protocolVersion: 1,
  modes: [
    {
      id: "quick",
      label: "Rapide",
      description: "5 essais, comme Human Benchmark.",
      main: { key: "median", label: "Médiane", unit: "ms", decimals: 0, direction: "lower" },
    },
    {
      id: "standard",
      label: "Standard",
      description: "20 essais : un résultat bien plus stable pour suivre ta progression.",
      main: { key: "median", label: "Médiane", unit: "ms", decimals: 0, direction: "lower" },
    },
  ],
  metrics: [
    { key: "median", label: "Médiane", unit: "ms", decimals: 0 },
    { key: "mean", label: "Moyenne", unit: "ms", decimals: 0 },
    { key: "sd", label: "Écart-type", unit: "ms", decimals: 0 },
    { key: "best", label: "Meilleur", unit: "ms", decimals: 0 },
    { key: "worst", label: "Plus lent", unit: "ms", decimals: 0 },
    { key: "slowest10", label: "Seuil des 10 % les plus lents", unit: "ms", decimals: 0 },
    { key: "validTrials", label: "Essais valides", decimals: 0 },
    { key: "falseStarts", label: "Faux départs", decimals: 0 },
  ],
  start: startReaction,
};
