import type { Metric, TestDefinition } from "../../core/types";
import { LAG_BUCKETS, type WordBand } from "./logic";
import bank from "./mots-fr.json";
import { startVerbal } from "./view";

const bandMetrics: Metric[] = (bank.tranches as WordBand[]).map((b) => ({
  key: `accuracy_${b.id}`, label: `Précision, mots ${b.nom.toLowerCase()}s`, percent: true,
}));

const lagMetrics: Metric[] = LAG_BUCKETS.map((b) => ({
  key: b.key, label: `Mots reconnus après ${b.label}`, percent: true,
}));

export const verbalTest: TestDefinition = {
  id: "verbal",
  name: "Mémoire verbale",
  summary: "Ce mot, tu l'as déjà vu pendant ce test ?",
  instructions: [
    "Les mots apparaissent un par un.",
    "Réponds « Déjà vu » (touche V) s'il est déjà apparu pendant ce test, « Nouveau » (touche N) sinon.",
    "La vitesse compte peu : vise la justesse.",
  ],
  category: "Mémoire",
  protocolVersion: 1,
  modes: [
    {
      id: "arcade",
      label: "Arcade",
      description: "3 vies, comme Human Benchmark. Score = bonnes réponses.",
      main: { key: "score", label: "Score", decimals: 0, direction: "higher" },
    },
    {
      id: "standard",
      label: "Standard",
      description: "120 mots, sans vies. Score = d′, ta mémoire sans l'effet de ta stratégie. Le mode pour suivre ta progression.",
      main: {
        key: "dPrime", label: "d′", decimals: 2, direction: "higher",
        help: "Capacité à distinguer les mots vus des nouveaux. 0 = hasard, 2 = bon, 3 et plus = très bon.",
      },
    },
  ],
  metrics: [
    { key: "score", label: "Bonnes réponses", decimals: 0 },
    { key: "trials", label: "Mots présentés", decimals: 0 },
    { key: "accuracy", label: "Précision", percent: true },
    { key: "dPrime", label: "d′ (discrimination)", decimals: 2, help: "0 = hasard. Plus c'est haut, mieux tu distingues vu et nouveau." },
    { key: "criterion", label: "c (biais)", decimals: 2, help: "Positif : tu réponds plutôt « nouveau ». Négatif : plutôt « déjà vu »." },
    { key: "hitRate", label: "Mots vus reconnus", percent: true },
    { key: "falseAlarmRate", label: "Fausses alarmes (« vu » à tort)", percent: true },
    { key: "rtMedian", label: "Temps de réponse médian", unit: "ms", decimals: 0 },
    ...bandMetrics,
    ...lagMetrics,
  ],
  start: startVerbal,
};
