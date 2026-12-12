// Stockage en mémoire : pour les tests automatiques.
import type { Session } from "../core/types";
import { byDate, type SessionStore } from "./store";

export class MemoryStore implements SessionStore {
  private readonly sessions = new Map<string, Session>();

  async add(session: Session): Promise<void> {
    this.sessions.set(session.id, structuredClone(session));
  }

  async list(testId?: string): Promise<Session[]> {
    return [...this.sessions.values()]
      .filter((s) => testId === undefined || s.testId === testId)
      .sort(byDate)
      .map((s) => structuredClone(s));
  }

  async remove(id: string): Promise<void> {
    this.sessions.delete(id);
  }

  async clear(): Promise<void> {
    this.sessions.clear();
  }

  async importMany(sessions: Session[]): Promise<number> { // même règle que IndexedDbStore
    let added = 0;
    for (const s of sessions) {
      if (!this.sessions.has(s.id)) {
        this.sessions.set(s.id, structuredClone(s));
        added++;
      }
    }
    return added;
  }
}
