// Empan (« span ») : la longueur augmente tant qu'on réussit.
// Règle classique (test de Corsi, empan de chiffres) : jusqu'à `triesPerLength` essais par longueur ;
// un essai réussi fait passer à la longueur suivante, tous ratés = fin. Empan = plus longue série réussie.

export interface SpanRules {
  startLength: number;
  triesPerLength: number;
  maxLength: number;
}

export class SpanStaircase {
  length: number;
  longest = 0; // plus longue série réussie
  private failures = 0;
  private finished = false;

  constructor(private readonly rules: SpanRules) {
    this.length = rules.startLength;
  }

  get isDone(): boolean {
    return this.finished;
  }

  get triesLeft(): number {
    return this.rules.triesPerLength - this.failures;
  }

  record(correct: boolean): void {
    if (this.finished) throw new Error("record : déjà terminé");
    if (correct) {
      this.longest = Math.max(this.longest, this.length);
      this.failures = 0;
      if (this.length >= this.rules.maxLength) this.finished = true;
      else this.length++;
    } else if (++this.failures >= this.rules.triesPerLength) {
      this.finished = true;
    }
  }
}
