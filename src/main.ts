// Point d'entrée : stockage, réglages, navigation.
import "@fontsource-variable/fredoka";
import "@fontsource-variable/nunito";
import "./style.css";
import { IndexedDbStore } from "./storage/indexeddb-store";
import { MemoryStore } from "./storage/memory-store";
import { loadSettings, saveSettings } from "./storage/settings";
import type { SessionStore } from "./storage/store";
import type { App, Page } from "./ui/app";
import { historyPage } from "./ui/pages/history";
import { homePage } from "./ui/pages/home";
import { settingsPage } from "./ui/pages/settings";
import { testPage } from "./ui/pages/test";
import { parseRoute, type Route } from "./ui/router";

function pageFor(route: Route): Page {
  switch (route.page) {
    case "home": return homePage;
    case "test": return testPage(route.testId);
    case "history": return historyPage(route.testId);
    case "settings": return settingsPage;
  }
}

async function openStore(): Promise<{ store: SessionStore; persistent: boolean }> {
  try {
    return { store: await IndexedDbStore.open(), persistent: true };
  } catch {
    return { store: new MemoryStore(), persistent: false }; // navigateur sans IndexedDB
  }
}

async function main(): Promise<void> {
  const root = document.getElementById("app")!;
  const { store, persistent } = await openStore();
  const app: App = {
    store,
    persistent,
    settings: loadSettings(),
    updateSettings(change) {
      this.settings = { ...this.settings, ...change };
      saveSettings(this.settings);
    },
  };

  let cleanup: void | (() => void);
  const show = () => {
    cleanup?.();
    window.scrollTo(0, 0);
    cleanup = pageFor(parseRoute(location.hash))(root, app);
  };
  window.addEventListener("hashchange", show);
  show();
}

void main();
