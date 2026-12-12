import { describe, expect, it } from "vitest";
import type { Session } from "../core/types";
import { backupFileName, createBackup, parseBackup } from "./backup";
import { MemoryStore } from "./memory-store";

function session(id: string, startedAt: string, testId = "reaction"): Session {
  return {
    id, testId, startedAt, protocolVersion: 1, modeId: "standard", durationMs: 1000,
    device: { name: "PC", pointer: "fine", screen: "", userAgent: "" },
    appVersion: "0.0.0", seed: 1, mainScore: 250, metrics: { median: 250 }, trials: [],
  };
}

describe("stockage", () => {
  it("liste triée par date et filtrée par test", async () => {
    const store = new MemoryStore();
    await store.add(session("b", "2026-12-02T10:00:00Z"));
    await store.add(session("a", "2026-12-01T10:00:00Z"));
    await store.add(session("c", "2026-12-03T10:00:00Z", "verbal"));
    expect((await store.list("reaction")).map((s) => s.id)).toEqual(["a", "b"]);
    expect(await store.list()).toHaveLength(3);
  });
  it("import sans doublon", async () => {
    const store = new MemoryStore();
    await store.add(session("a", "2026-12-01T10:00:00Z"));
    const added = await store.importMany([session("a", "2026-12-01T10:00:00Z"), session("b", "2026-12-02T10:00:00Z")]);
    expect(added).toBe(1);
    expect(await store.list()).toHaveLength(2);
  });
});

describe("export / import", () => {
  it("aller-retour", () => {
    const sessions = [session("a", "2026-12-01T10:00:00Z")];
    expect(parseBackup(JSON.stringify(createBackup(sessions)))).toEqual(sessions);
  });
  it("refuse un fichier étranger ou abîmé", () => {
    expect(() => parseBackup("pas du json")).toThrow(/JSON/);
    expect(() => parseBackup(JSON.stringify({ format: "autre" }))).toThrow(/export/);
    const bad = createBackup([session("a", "date-fausse")]);
    expect(() => parseBackup(JSON.stringify(bad))).toThrow(/n° 1/);
  });
  it("nom de fichier unique à la seconde", () => {
    expect(backupFileName(new Date(2026, 11, 11, 9, 5, 7))).toBe("tests-cognitifs-export-2026-12-11-090507.json");
  });
});
