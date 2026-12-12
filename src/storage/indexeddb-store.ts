// Stockage dans le navigateur (IndexedDB) : gros volume, persistant, propre à ce navigateur.
import type { Session } from "../core/types";
import { byDate, type SessionStore } from "./store";

const DB_NAME = "tests-cognitifs";
const DB_VERSION = 1;
const SESSIONS = "sessions";

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export class IndexedDbStore implements SessionStore {
  private constructor(private readonly db: IDBDatabase) {}

  static async open(): Promise<IndexedDbStore> {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const store = req.result.createObjectStore(SESSIONS, { keyPath: "id" });
      store.createIndex("testId", "testId");
    };
    const store = new IndexedDbStore(await request(req));
    // demande au navigateur de ne pas effacer les données en cas de manque de place
    await navigator.storage?.persist?.().catch(() => false);
    return store;
  }

  async add(session: Session): Promise<void> {
    const tx = this.db.transaction(SESSIONS, "readwrite");
    tx.objectStore(SESSIONS).put(session);
    await done(tx);
  }

  async list(testId?: string): Promise<Session[]> {
    const store = this.db.transaction(SESSIONS).objectStore(SESSIONS);
    const all = testId === undefined
      ? await request(store.getAll())
      : await request(store.index("testId").getAll(testId));
    return (all as Session[]).sort(byDate);
  }

  async remove(id: string): Promise<void> {
    const tx = this.db.transaction(SESSIONS, "readwrite");
    tx.objectStore(SESSIONS).delete(id);
    await done(tx);
  }

  async clear(): Promise<void> {
    const tx = this.db.transaction(SESSIONS, "readwrite");
    tx.objectStore(SESSIONS).clear();
    await done(tx);
  }

  async importMany(sessions: Session[]): Promise<number> {
    const known = new Set(await request(this.db.transaction(SESSIONS).objectStore(SESSIONS).getAllKeys()));
    const fresh = [...new Map(sessions.filter((s) => !known.has(s.id)).map((s) => [s.id, s])).values()];
    const tx = this.db.transaction(SESSIONS, "readwrite");
    const store = tx.objectStore(SESSIONS);
    for (const s of fresh) store.put(s);
    await done(tx);
    return fresh.length;
  }
}
