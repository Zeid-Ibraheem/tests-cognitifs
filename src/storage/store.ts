// Interface de stockage : le reste du site ne connaît que ça.
// Aujourd'hui : IndexedDB (navigateur). Demain : un serveur, sans toucher aux tests ni à l'interface.
import type { Session } from "../core/types";

export interface SessionStore {
  add(session: Session): Promise<void>;
  list(testId?: string): Promise<Session[]>; // triées de la plus ancienne à la plus récente
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
  // ajoute les sessions absentes (même id = ignorée), renvoie le nombre ajouté
  importMany(sessions: Session[]): Promise<number>;
}

export function byDate(a: Session, b: Session): number {
  return a.startedAt.localeCompare(b.startedAt);
}
