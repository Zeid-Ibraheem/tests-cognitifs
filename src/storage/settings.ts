// Réglages de l'utilisateur, propres à ce navigateur.
import { defaultDeviceName, detectPointer } from "../core/device";

const KEY = "tests-cognitifs:reglages";

export interface Settings {
  deviceName: string;
  lastModes: Record<string, string>; // test → dernier mode choisi
}

function defaults(): Settings {
  return { deviceName: defaultDeviceName(detectPointer()), lastModes: {} };
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...defaults(), ...(JSON.parse(raw) as Partial<Settings>) } : defaults();
  } catch {
    return defaults();
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // stockage refusé (navigation privée) : réglages gardés pour cette visite seulement
  }
}
