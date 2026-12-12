// Export / import JSON : la seule copie hors du navigateur (vider le navigateur efface tout).
import type { Session } from "../core/types";

export const BACKUP_FORMAT = "tests-cognitifs";
export const BACKUP_VERSION = 1;

export interface Backup {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  sessions: Session[];
}

export function createBackup(sessions: Session[], now = new Date()): Backup {
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: now.toISOString(), sessions };
}

// nom unique (date + heure) : pas de « export(1).json » dans les téléchargements
export function backupFileName(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  const stamp = `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}${p(now.getSeconds())}`;
  return `tests-cognitifs-export-${stamp}.json`;
}

function isSession(x: unknown): x is Session {
  if (typeof x !== "object" || x === null) return false;
  const s = x as Record<string, unknown>;
  return typeof s.id === "string" && typeof s.testId === "string" && typeof s.modeId === "string" &&
    typeof s.startedAt === "string" && !Number.isNaN(Date.parse(s.startedAt)) &&
    typeof s.protocolVersion === "number" && (typeof s.mainScore === "number" || s.mainScore === null) &&
    typeof s.metrics === "object" && s.metrics !== null && Array.isArray(s.trials) &&
    typeof s.device === "object" && s.device !== null;
}

// vérifie tout ce qui est lu : un fichier abîmé ne doit rien casser
export function parseBackup(text: string): Session[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("Ce fichier n'est pas du JSON valide.");
  }
  const b = data as Partial<Backup>;
  if (b?.format !== BACKUP_FORMAT) throw new Error("Ce fichier n'est pas un export de Tests cognitifs.");
  if (typeof b.version !== "number" || b.version > BACKUP_VERSION) {
    throw new Error("Export fait avec une version plus récente du site : mets le site à jour.");
  }
  if (!Array.isArray(b.sessions)) throw new Error("Export sans sessions.");
  const bad = b.sessions.findIndex((s) => !isSession(s));
  if (bad !== -1) throw new Error(`Session n° ${bad + 1} invalide dans le fichier.`);
  return b.sessions;
}
