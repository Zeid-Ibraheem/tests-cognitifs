// Page d'un test : un grand bandeau de jeu (accueil → jeu → résultat), puis progression, détail et explications.
import { describeDevice } from "../../core/device";
import { h } from "../../core/dom";
import { randomSeed } from "../../core/random";
import { AbortedError, type Mode, type Run, type Session, type TestDefinition, type TestOutcome } from "../../core/types";
import { median } from "../../stats/descriptive";
import { compareToHistory, RELIABLE_AFTER } from "../../stats/history";
import { findTest } from "../../tests/catalog";
import type { App, Page } from "../app";
import { progressChart } from "../chart";
import { formatValue } from "../format";
import { href } from "../router";
import { icon } from "../sparkline";
import { tile } from "../widgets";

type Phase = "idle" | "running" | "result";

export function testPage(testId: string): Page {
  return (root, app) => {
    const test = findTest(testId);
    if (!test) {
      root.replaceChildren(h("section", { class: "contenu" }, h("p", {}, "Ce test n'existe pas. ", h("a", { href: "#/" }, "Voir tous les tests"))));
      return;
    }
    return new TestScreen(root, app, test).cleanup;
  };
}

class TestScreen {
  private mode: Mode;
  private phase: Phase = "idle";
  private run: Run | null = null;
  private destroyChart: (() => void) | undefined;
  private readonly controller = new AbortController();

  private readonly band = h("div", { class: "jeu", tabindex: 0 });
  private readonly stage = h("div", { class: "jeu-scene" });
  private readonly stop = h("button", { class: "jeu-arreter", type: "button" }, "Arrêter", h("kbd", {}, "Échap"));
  private readonly detail = h("section", { class: "carte", hidden: true });
  private readonly progress = h("section", { class: "carte" });

  constructor(root: HTMLElement, private readonly app: App, private readonly test: TestDefinition) {
    this.mode = test.modes.find((m) => m.id === app.settings.lastModes[test.id]) ?? test.modes[0];
    const { signal } = this.controller;
    this.band.append(this.stage, this.stop);

    root.replaceChildren(
      h("section", { class: "bandeau" }, this.band),
      h("section", { class: "contenu grille-cartes" },
        this.detail,
        this.progress,
        h("section", { class: "carte" },
          h("h2", {}, "Comment ça marche"),
          ...test.instructions.map((t) => h("p", {}, t)),
          ...test.about.map((t) => h("p", { class: "discret" }, t)))),
    );

    this.stop.addEventListener("click", () => this.run?.abort(), { signal });
    window.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      if (e.code === "Escape" && this.phase === "running") this.run?.abort();
      const onControl = e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement ||
        e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (e.code === "Space" && !onControl && this.phase !== "running") {
        e.preventDefault();
        void this.start();
      }
    }, { signal });

    void this.showIdle();
    void this.renderProgress();
  }

  readonly cleanup = () => {
    this.controller.abort();
    this.run?.abort();
    this.destroyChart?.();
  };

  private setPhase(phase: Phase): void {
    this.phase = phase;
    this.band.dataset.phase = phase;
    this.stop.hidden = phase !== "running";
  }

  // historique comparable : même test, mode, protocole et appareil
  private async comparable(): Promise<Session[]> {
    return (await this.app.store.list(this.test.id)).filter((s) =>
      s.modeId === this.mode.id && s.protocolVersion === this.test.protocolVersion &&
      s.device.name === this.app.settings.deviceName && s.mainScore !== null);
  }

  private async showIdle(): Promise<void> {
    this.setPhase("idle");
    this.detail.hidden = true;
    const rows = await this.comparable();
    if (this.phase !== "idle") return;
    const main = this.mode.main;
    const values = rows.map((s) => s.mainScore!);
    const best = values.length ? (main.direction === "higher" ? Math.max(...values) : Math.min(...values)) : null;

    const modes = this.test.modes.length > 1
      ? h("div", { class: "segment", role: "group", "aria-label": "Mode" }, ...this.test.modes.map((m) =>
        h("button", {
          type: "button", class: "segment-choix", "aria-pressed": String(m === this.mode),
          onclick: () => {
            this.mode = m;
            this.app.updateSettings({ lastModes: { ...this.app.settings.lastModes, [this.test.id]: m.id } });
            void this.showIdle();
            void this.renderProgress();
          },
        }, m.label)))
      : null;

    const start = h("button", { class: "bouton jaune grand", type: "button", onclick: () => void this.start() }, "Commencer");
    this.stage.replaceChildren(h("div", { class: "jeu-centre" },
      icon(this.test.icon, "icone-bandeau"),
      h("h1", { class: "titre-bandeau" }, this.test.name),
      h("p", { class: "sous-bandeau" }, this.test.summary),
      modes ?? "",
      h("p", { class: "mode-explication" }, this.mode.description),
      start,
      h("p", { class: "astuce" }, "ou appuie sur Espace"),
      values.length
        ? h("div", { class: "pastilles" },
          h("span", { class: "pastille" }, "Record ", h("strong", {}, formatValue(best, main))),
          h("span", { class: "pastille" }, "Dernier ", h("strong", {}, formatValue(values.at(-1)!, main))),
          h("span", { class: "pastille" }, "Sessions ", h("strong", {}, String(values.length))))
        : "",
    ));
  }

  private async start(): Promise<void> {
    if (this.phase === "running") return;
    this.setPhase("running");
    this.detail.hidden = true;
    this.band.focus({ preventScroll: true });
    this.band.scrollIntoView({ block: "nearest", behavior: "instant" });

    const seed = randomSeed();
    const startedAt = new Date();
    const t0 = performance.now();
    this.run = this.test.start(this.stage, { modeId: this.mode.id, seed });

    let outcome: TestOutcome;
    try {
      outcome = await this.run.done;
    } catch (error) {
      if (error instanceof AbortedError) {
        delete this.stage.dataset.etat;
        if (!this.controller.signal.aborted) void this.showIdle();
        return;
      }
      throw error;
    } finally {
      this.run = null;
    }
    delete this.stage.dataset.etat;

    const session: Session = {
      id: crypto.randomUUID(),
      testId: this.test.id,
      protocolVersion: this.test.protocolVersion,
      modeId: this.mode.id,
      startedAt: startedAt.toISOString(),
      durationMs: Math.round(performance.now() - t0),
      device: describeDevice(this.app.settings.deviceName),
      appVersion: __APP_VERSION__,
      seed,
      ...outcome,
    };
    const previous = (await this.comparable()).map((s) => s.mainScore!);
    let saved = true;
    try {
      await this.app.store.add(session);
    } catch {
      saved = false;
    }
    this.showResult(session, previous, saved);
    void this.renderProgress();
  }

  private showResult(session: Session, previous: number[], saved: boolean): void {
    this.setPhase("result");
    const main = this.mode.main;
    const cmp = compareToHistory(session.mainScore, previous, main.direction);

    let verdict: string;
    if (session.mainScore === null) verdict = "Pas assez de réponses valides pour un score.";
    else if (previous.length === 0) verdict = "Premier résultat ! Rejoue pour voir ta progression.";
    else if (cmp.isPersonalBest) verdict = "Nouveau record personnel !";
    else verdict = `Mieux que ${Math.round(cmp.rank! * 100)} % de tes ${previous.length} parties précédentes.`;

    const notes: string[] = [];
    if (previous.length > 0 && !cmp.reliable) notes.push(`Référence provisoire (${previous.length} sur ${RELIABLE_AFTER} parties) : au début, on progresse surtout en s'habituant au test.`);
    if (!saved) notes.push("Résultat non enregistré : le navigateur a refusé le stockage.");
    if (saved && !this.app.persistent) notes.push("Ce navigateur efface tout à la fermeture : exporte tes résultats dans les réglages.");

    const replay = h("button", { class: "bouton jaune grand", type: "button", onclick: () => void this.start() }, "Rejouer");
    this.stage.replaceChildren(h("div", { class: "jeu-centre resultat" },
      icon(this.test.icon, "icone-bandeau petite"),
      h("p", { class: "resultat-nom", title: main.help ?? "" }, main.label),
      h("p", { class: "resultat-valeur" }, formatValue(session.mainScore, { ...main, unit: undefined }),
        main.unit ? h("span", { class: "resultat-unite" }, ` ${main.unit}`) : ""),
      h("p", { class: cmp.isPersonalBest ? "resultat-verdict record-battu" : "resultat-verdict" }, verdict),
      ...notes.map((n) => h("p", { class: "resultat-note" }, n)),
      h("div", { class: "resultat-actions" },
        replay,
        h("button", { class: "bouton blanc", type: "button", onclick: () => this.detail.scrollIntoView({ behavior: "smooth" }) }, "Voir le détail")),
    ));

    const metrics = this.test.metrics.filter((m) => m.key !== main.key);
    this.detail.hidden = false;
    this.detail.replaceChildren(
      h("h2", {}, "Détail de cette partie"),
      h("dl", { class: "mesures" }, ...metrics.flatMap((m) => [
        h("dt", { title: m.help ?? "" }, m.label, m.help ? h("span", { class: "aide", "aria-hidden": "true" }, " ?") : ""),
        h("dd", {}, formatValue(session.metrics[m.key], m)),
      ])),
    );
    replay.focus({ preventScroll: true });
  }

  private async renderProgress(): Promise<void> {
    const rows = await this.comparable();
    this.destroyChart?.();
    this.destroyChart = undefined;
    const main = this.mode.main;
    const values = rows.map((s) => s.mainScore!);
    const best = values.length ? (main.direction === "higher" ? Math.max(...values) : Math.min(...values)) : null;
    const chartBox = h("div", { class: "graphique" });

    this.progress.replaceChildren(
      h("h2", {}, "Ta progression"),
      h("p", { class: "discret" }, `Mode ${this.mode.label.toLowerCase()}, sur l'appareil « ${this.app.settings.deviceName} ».`),
      h("div", { class: "tuiles" },
        tile("Parties", String(rows.length)),
        tile("Record", formatValue(best, main)),
        tile("Médiane récente", formatValue(median(values.slice(-10)), main))),
      chartBox,
      h("a", { class: "lien", href: href({ page: "history", testId: this.test.id }) }, "Voir toutes les parties"),
    );
    if (rows.length >= 2) {
      this.destroyChart = progressChart(chartBox, rows.map((s) => ({ date: s.startedAt, value: s.mainScore! })), main);
    } else {
      chartBox.append(h("p", { class: "discret" }, "La courbe s'affiche dès ta deuxième partie dans ce mode."));
    }
  }
}
