// Liste des tests : ajouter un test = l'importer ici, rien d'autre à toucher.
import { reactionTest } from "./reaction";
import { verbalTest } from "./verbal";
import type { TestDefinition } from "../core/types";

export const TESTS: readonly TestDefinition[] = [reactionTest, verbalTest];

export function findTest(id: string): TestDefinition | undefined {
  return TESTS.find((t) => t.id === id);
}
