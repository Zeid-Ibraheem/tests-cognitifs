// Ce que chaque page reçoit : le stockage et les réglages.
import type { SessionStore } from "../storage/store";
import type { Settings } from "../storage/settings";

export interface App {
  store: SessionStore;
  settings: Settings;
  persistent: boolean; // false = données perdues à la fermeture (navigateur sans IndexedDB)
  updateSettings(change: Partial<Settings>): void;
}

// une page s'affiche dans `root` et peut renvoyer une fonction de nettoyage
export type Page = (root: HTMLElement, app: App) => void | (() => void);
