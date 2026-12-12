// Aide commune pour lancer un test : gère la fin, l'abandon et le nettoyage des écouteurs.
import { AbortedError, type Run, type TestOutcome } from "./types";

export interface RunControls {
  signal: AbortSignal; // passé aux écouteurs : retirés automatiquement à la fin
  finish(outcome: TestOutcome): void;
  fail(error: unknown): void;
}

export function createRun(setup: (controls: RunControls) => void): Run {
  const controller = new AbortController();
  let settle!: { resolve: (o: TestOutcome) => void; reject: (e: unknown) => void };
  const done = new Promise<TestOutcome>((resolve, reject) => (settle = { resolve, reject }));

  const end = () => controller.abort(new AbortedError());
  const controls: RunControls = {
    signal: controller.signal,
    finish: (outcome) => {
      end();
      settle.resolve(outcome);
    },
    fail: (error) => {
      end();
      settle.reject(error);
    },
  };
  try {
    setup(controls);
  } catch (error) {
    controls.fail(error);
  }
  return {
    done,
    abort: () => controls.fail(new AbortedError()),
  };
}
