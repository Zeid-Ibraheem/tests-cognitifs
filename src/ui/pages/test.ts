// Page d'un test : une grande zone de jeu (accueil → test → résultat), la progression et l'explication dessous.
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
      root.replaceChildren(h("p", {}, "Ce test n'existe pas. ", h("a", { href: "#/" }, "Voir les tests")));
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

  private readonly modes = h("div", { class: "segment", role: "group", "aria-label": "Mode" });
  private readonly stop = h("button", { class: "lien-discret", type: "button", hidden: true }, "Arrêter", h("kbd", {}, "Échap"));
  private readonly band = h("div", { class: "jeu", tabindex: 0 });
  private readonly detail = h("section", { class: "bloc", hidden: true });
  private readonly progress = h("section", { class: "bloc" });

  constructor(root: HTMLElement, private readonly app: App, private readonly test: TestDefinition) {
    this.mode = test.modes.find((m) => m.id === app.settings.lastModes[test.id]) ?? test.modes[0];
    const { signal } = this.controller;

    root.replaceChildren(h("div", { class: "page-test" },
      h("div", { class: "barre-test" }, h("a", { class: "lien-discret", href: href({ page: "home" }) }, "Tous les tests"), this.modes, this.stop),
      this.band,
      this.detail,
      this.progress,
      h("section", { class: "bloc" },
        h("h2", {}, "Comment ça marche"),
        ...test.instructions.map((t) => h("p", {}, t)),
        ...test.about.map((t) => h("p", { class: "discret" }, t))),
    ));

    this.stop.addEventListener("click", () => this.run?.abort(), { signal });
    this.band.addEventListener("click", () => this.phase === "idle" && this.start(), { signal });
    window.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      if (e.code === "Escape" && this.phase === "running") this.run?.abort();
      const onControl = e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement;
      if (e.code === "Space" && !onControl && this.phase !== "running") {
        e.preventDefault();
        this.start();
      }
    }, { signal });

    this.renderModes();
    this.showIdle();
    void this.renderProgress();
  }

  readonly cleanup = () => {
    this.controller.abort();
    this.run?.abort();
    this.destroyChart?.();
  };

  private renderModes(): void {
    this.modes.replaceChildren(...this.test.modes.map((m) =>
      h("button", {
        type: "button", class: "segment-choix", "aria-pressed": String(m === this.mode), title: m.description,
        onclick: () => {
          if (this.phase === "running") return;
          this.mode = m;
          this.app.updateSettings({ lastModes: { ...this.app.settings.lastModes, [this.test.id]: m.id } });
          this.renderModes();
          this.showIdle();
          void this.renderProgress();
        },
      }, m.label)));
  }

  private setPhase(phase: Phase): void {
    this.phase = phase;
    this.band.dataset.phase = phase;
    this.modes.hidden = phase === "running";
    this.stop.hidden = phase !== "running";
  }

  private showIdle(): void {
    this.setPhase("idle");
    this.detail.hidden = true;
    this.band.replaceChildren(h("div", { class: "jeu-centre" },
      icon(this.test.icon, "icone-jeu"),
      h("h1", { class: "jeu-titre" }, this.test.name),
      h("p", { class: "jeu-sous" }, this.test.summary),
      h("p", { class: "jeu-invite" }, "Clique ou appuie sur Espace pour commencer"),
      h("p", { class: "jeu-mode" }, this.mode.description),
    ));
  }

  private async start(): Promise<void> {
    if (this.phase === "running") return;
    this.setPhase("running");
    this.detail.hidden = true;
    this.band.focus({ preventScroll: true });
    this.band.scrollIntoView({ block: "center", behavior: "instant" });

    const seed = randomSeed();
    const startedAt = new Date();
    const t0 = performance.now();
    this.run = this.test.start(this.band, { modeId: this.mode.id, seed });

    let outcome: TestOutcome;
    try {
      outcome = await this.run.done;
    } catch (error) {
      if (error instanceof AbortedError) {
        delete this.band.dataset.etat;
        if (!this.controller.signal.aborted) this.showIdle();
        return;
      }
      throw error;
    } finally {
      this.run = null;
    }
    delete this.band.dataset.etat;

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

  // historique comparable : même test, mode, protocole et appareil
  private async comparable(): Promise<Session[]> {
    return (await this.app.store.list(this.test.id)).filter((s) =>
      s.modeId === this.mode.id && s.protocolVersion === this.test.protocolVersion &&
      s.device.name === this.app.settings.deviceName && s.mainScore !== null);
  }

  private showResult(session: Session, previous: number[], saved: boolean): void {
    this.setPhase("result");
    const main = this.mode.main;
    const cmp = compareToHistory(session.mainScore, previous, main.direction);

    let verdict: string;
    if (session.mainScore === null) verdict = "Pas assez de réponses valides pour un score.";
    else if (previous.length === 0) verdict = "Premier résultat dans ce mode : refais le test pour voir ta progression.";
    else if (cmp.isPersonalBest) verdict = "Nouveau record personnel.";
    else verdict = `Mieux que ${Math.round(cmp.rank! * 100)} % de tes ${previous.length} sessions précédentes.`;

    const notes: string[] = [];
    if (previous.length > 0 && !cmp.reliable) notes.push(`Référence provisoire (${previous.length} sur ${RELIABLE_AFTER} sessions) : au début, on progresse surtout en s'habituant au test.`);
    if (!saved) notes.push("Résultat non enregistré : le navigateur a refusé le stockage.");
    if (saved && !this.app.persistent) notes.push("Ce navigateur efface tout à la fermeture : exporte tes résultats dans les réglages.");

    const value = formatValue(session.mainScore, { ...main, unit: undefined });
    this.band.replaceChildren(h("div", { class: "jeu-centre resultat" },
      h("p", { class: "resultat-nom", title: main.help ?? "" }, main.label),
      h("p", { class: "resultat-valeur" }, value, main.unit ? h("span", { class: "resultat-unite" }, main.unit) : null),
      h("p", { class: cmp.isPersonalBest ? "resultat-verdict record" : "resultat-verdict" }, verdict),
      ...notes.map((n) => h("p", { class: "resultat-note" }, n)),
      h("div", { class: "resultat-actions" },
        h("button", { class: "bouton principal", type: "button", onclick: () => void this.start() }, "Rejouer", h("kbd", {}, "Espace")),
        h("button", { class: "bouton", type: "button", onclick: () => this.detail.scrollIntoView({ behavior: "smooth" }) }, "Voir le détail")),
    ));

    const metrics = this.test.metrics.filter((m) => m.key !== main.key);
    this.detail.hidden = false;
    this.detail.replaceChildren(
      h("h2", {}, "Détail de cette session"),
      h("dl", { class: "mesures" }, ...metrics.flatMap((m) => [
        h("dt", { title: m.help ?? "" }, m.label, m.help ? h("span", { class: "aide", "aria-hidden": "true" }, " ?") : null),
        h("dd", {}, formatValue(session.metrics[m.key], m)),
      ])),
    );
    this.band.querySelector<HTMLButtonElement>(".bouton.principal")?.focus({ preventScroll: true });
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
        tile("Sessions", String(rows.length)),
        tile("Record", formatValue(best, main)),
        tile("Médiane des 10 dernières", formatValue(median(values.slice(-10)), main))),
      chartBox,
      h("a", { class: "lien-discret", href: href({ page: "history", testId: this.test.id }) }, "Toutes les sessions"),
    );
    if (rows.length >= 2) {
      this.destroyChart = progressChart(chartBox, rows.map((s) => ({ date: s.startedAt, value: s.mainScore! })), main);
    } else {
      chartBox.append(h("p", { class: "discret" }, "La courbe s'affiche dès ta deuxième session dans ce mode."));
    }
  }
}
