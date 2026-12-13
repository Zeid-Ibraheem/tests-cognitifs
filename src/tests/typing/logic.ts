// Vitesse de frappe : on recopie un texte. Mesures : mots par minute (1 mot = 5 caractères, la norme)
// et précision (part des frappes justes du premier coup).
import { pick, type Rng } from "../../core/random";
import type { TestOutcome } from "../../core/types";
import { TEXTS } from "./texts";

export interface TypingTrial {
  index: number; // position dans le texte
  expected: string;
  typed: string;
  atMs: number; // depuis la première frappe
}

export class TypingSession {
  readonly text: string;
  private typed = "";
  private startedAt: number | null = null;
  private endedAt: number | null = null;
  private keystrokes = 0;
  private errors = 0;
  private readonly log: TypingTrial[] = [];

  constructor(rng: Rng, texts: readonly string[] = TEXTS) {
    this.text = pick(rng, texts);
  }

  get value(): string {
    return this.typed;
  }

  get isDone(): boolean {
    return this.endedAt !== null;
  }

  get started(): boolean {
    return this.startedAt !== null;
  }

  // nouvel état du champ de saisie (frappes, effacements, collages)
  update(value: string, now: number): void {
    if (this.isDone) return;
    const next = value.slice(0, this.text.length);
    if (this.startedAt === null && next.length > 0) this.startedAt = now;
    // chaque caractère ajouté en fin de saisie = une frappe, comparée au texte
    if (next.length > this.typed.length && next.startsWith(this.typed)) {
      for (let i = this.typed.length; i < next.length; i++) {
        this.keystrokes++;
        if (next[i] !== this.text[i]) this.errors++;
        this.log.push({ index: i, expected: this.text[i], typed: next[i], atMs: Math.round(now - this.startedAt!) });
      }
    }
    this.typed = next;
    if (this.typed.length >= this.text.length) this.endedAt = now;
  }

  // caractères justes à leur place
  correctChars(): number {
    let n = 0;
    for (let i = 0; i < this.typed.length; i++) if (this.typed[i] === this.text[i]) n++;
    return n;
  }

  outcome(): TestOutcome {
    const minutes = this.startedAt !== null && this.endedAt !== null ? (this.endedAt - this.startedAt) / 60000 : null;
    const wpm = minutes && minutes > 0 ? this.correctChars() / 5 / minutes : null;
    const raw = minutes && minutes > 0 ? this.typed.length / 5 / minutes : null;
    return {
      mainScore: wpm === null ? null : Math.round(wpm),
      metrics: {
        wpm,
        rawWpm: raw,
        accuracy: this.keystrokes === 0 ? null : 1 - this.errors / this.keystrokes,
        errors: this.errors,
        durationS: minutes === null ? null : minutes * 60,
        chars: this.text.length,
      },
      trials: [...this.log],
    };
  }
}
