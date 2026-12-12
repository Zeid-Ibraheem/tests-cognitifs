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
  summary: "Les mots défilent un par un. Celui-là, tu l'as déjà vu ?",
  instructions: [
    "Réponds « Déjà vu » (touche V) si le mot est déjà apparu pendant ce test, « Nouveau » (touche N) sinon.",
    "Prends ton temps : seule la justesse compte.",
  ],
  about: [
    "Mesure ta mémoire de reconnaissance. En mode Standard, le score est d′ : ta capacité à distinguer les mots vus des nouveaux, sans l'effet de ta façon de répondre quand tu doutes. 0 = hasard, 2 = bon, 3 et plus = très bon.",
    "Les mots viennent de trois niveaux de fréquence d'usage. Les mots rares sont en général mieux reconnus : c'est l'effet miroir, un des résultats les plus solides de la recherche sur la mémoire.",
  ],
  icon: '<path d="M3 5.5C6 4.5 9 4.6 12 6.5c3-1.9 6-2 9-1v13c-3-1-6-.9-9 1-3-1.9-6-2-9-1z"/><path d="M12 6.5v13"/>',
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
