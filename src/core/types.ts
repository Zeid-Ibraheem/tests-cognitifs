// Contrat commun à tous les tests : le cadre ne connaît que ces types.

export type Direction = "higher" | "lower"; // meilleur score : plus haut ou plus bas

export interface Metric {
  key: string;
  label: string;
  unit?: string;
  decimals?: number;
  percent?: boolean; // valeur entre 0 et 1, affichée en %
  help?: string; // explication courte, affichée au survol
}

export interface MainMetric extends Metric {
  direction: Direction;
}

export interface Mode {
  id: string;
  label: string;
  description: string;
  main: MainMetric; // score principal propre au mode (modes non comparables entre eux)
}

export type MetricValues = Record<string, number | null>;

// ce que renvoie un test terminé
export interface TestOutcome {
  mainScore: number | null;
  metrics: MetricValues;
  trials: unknown[];
}

export interface RunContext {
  modeId: string;
  seed: number;
}

export interface Run {
  done: Promise<TestOutcome>; // rejetée si le test est abandonné
  abort(): void;
}

export type Category = "Réflexes" | "Mémoire" | "Dextérité" | "Attention" | "Fonctions exécutives";

export interface TestDefinition {
  id: string;
  name: string;
  summary: string;
  instructions: string[];
  about: string[]; // ce que le test mesure et pourquoi (court)
  icon: string; // contenu SVG (viewBox 0 0 24 24, trait)
  category: Category;
  protocolVersion: number; // à augmenter si le protocole change (scores non comparables)
  modes: Mode[];
  metrics: Metric[];
  start(area: HTMLElement, ctx: RunContext): Run;
}

export interface Device {
  name: string;
  pointer: "fine" | "coarse" | "unknown";
  screen: string;
  userAgent: string;
}

// une session enregistrée
export interface Session {
  id: string;
  testId: string;
  protocolVersion: number;
  modeId: string;
  startedAt: string; // ISO 8601
  durationMs: number;
  device: Device;
  appVersion: string;
  seed: number;
  mainScore: number | null;
  metrics: MetricValues;
  trials: unknown[];
}

export class AbortedError extends Error {
  constructor() {
    super("Test abandonné");
    this.name = "AbortedError";
  }
}
