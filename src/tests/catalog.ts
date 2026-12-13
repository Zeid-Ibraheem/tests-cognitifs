// Liste des tests, dans l'ordre d'affichage : ajouter un test = l'importer ici, rien d'autre à toucher.
import type { TestDefinition } from "../core/types";
import { aimTest } from "./aim";
import { chimpTest } from "./chimp";
import { numberTest } from "./number";
import { reactionTest } from "./reaction";
import { sequenceTest } from "./sequence";
import { typingTest } from "./typing";
import { verbalTest } from "./verbal";
import { visualTest } from "./visual";

export const TESTS: readonly TestDefinition[] = [
  reactionTest, sequenceTest, aimTest, numberTest, verbalTest, chimpTest, visualTest, typingTest,
];

export function findTest(id: string): TestDefinition | undefined {
  return TESTS.find((t) => t.id === id);
}
