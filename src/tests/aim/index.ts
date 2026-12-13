import type { TestDefinition } from "../../core/types";
import { startAim } from "./view";

export const aimTest: TestDefinition = {
  id: "aim",
  name: "Aim Trainer",
  summary: "Touche 30 cibles le plus vite possible.",
  instructions: [
    "Touche la première cible pour lancer le chrono, puis les 30 suivantes le plus vite possible.",
    "Les clics à côté sont comptés.",
  ],
  about: [
    "Mesure la vitesse et la précision de tes gestes. En plus du temps moyen par cible, le site calcule ton débit selon la loi de Fitts (en bits par seconde) : une cible loin et petite est plus dure qu'une cible proche, et le débit en tient compte.",
    "La souris, le pavé tactile ou l'écran tactile changent beaucoup le résultat : compare seulement sur le même appareil.",
  ],
  icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  category: "Réflexes",
  protocolVersion: 1,
  modes: [
    { id: "standard", label: "Standard", description: "30 cibles, comme Human Benchmark.", main: { key: "mean", label: "Temps moyen par cible", unit: "ms", decimals: 0, direction: "lower" } },
  ],
  metrics: [
    { key: "mean", label: "Temps moyen par cible", unit: "ms", decimals: 0 },
    { key: "median", label: "Temps médian", unit: "ms", decimals: 0 },
    { key: "sd", label: "Écart-type", unit: "ms", decimals: 0 },
    { key: "throughput", label: "Débit (loi de Fitts)", unit: "bits/s", decimals: 2, help: "Difficulté de chaque cible (distance et taille) divisée par le temps mis. Plus c'est haut, mieux c'est." },
    { key: "accuracy", label: "Précision des clics", percent: true },
    { key: "misses", label: "Clics à côté", decimals: 0 },
  ],
  start: startAim,
};
