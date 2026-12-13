import type { TestDefinition } from "../../core/types";
import { startTyping } from "./view";

export const typingTest: TestDefinition = {
  id: "typing",
  name: "Vitesse de frappe",
  summary: "Recopie un court texte le plus vite et le plus juste possible.",
  instructions: [
    "Recopie le texte affiché. Le chrono démarre à la première lettre et s'arrête à la dernière.",
    "Tu peux corriger avec Retour arrière : la vitesse compte seulement les caractères justes.",
  ],
  about: [
    "Mots par minute : un mot vaut 5 caractères, la norme utilisée par les tests de frappe. Seuls les caractères justes comptent.",
    "La précision compte chaque frappe fausse, même corrigée ensuite. Les textes sont écrits pour ce site, en français courant avec accents.",
  ],
  icon: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7.5 14h9"/>',
  category: "Dextérité",
  protocolVersion: 1,
  modes: [
    { id: "standard", label: "Standard", description: "Un texte d'environ 200 caractères.", main: { key: "wpm", label: "Mots par minute", decimals: 0, direction: "higher" } },
  ],
  metrics: [
    { key: "wpm", label: "Mots par minute", decimals: 0 },
    { key: "rawWpm", label: "Mots par minute bruts (erreurs comprises)", decimals: 0 },
    { key: "accuracy", label: "Précision", percent: true },
    { key: "errors", label: "Frappes fausses", decimals: 0 },
    { key: "durationS", label: "Durée", unit: "s", decimals: 1 },
  ],
  start: startTyping,
};
