// Page d'un test : présentation → déroulement → résultat (enregistré).
import { describeDevice } from "../../core/device";
import { randomSeed } from "../../core/random";
import { AbortedError, type Mode, type Run, type Session, type TestDefinition, type TestOutcome } from "../../core/types";
import { compareToHistory, RELIABLE_AFTER } from "../../stats/history";
import { findTest } from "../../tests/catalog";
import type { App, Page } from "../app";
import { h } from "../../core/dom";
import { formatDuration, formatValue } from "../format";
import { href } from "../router";
import { tile } from "../widgets";

export function testPage(testId: string): Page {
  return (root, app) => {
    const test = findTest(testId);
    if (!test) {
      root.replaceChildren(h("p", {}, "Test inconnu. ", h("a", { href: "#/" }, "Retour aux tests")));
      return;
    }
    let current: Run | null = null;
    showIntro(root, app, test, (run) => (current = run));
    return () => current?.abort();
  };
}

function showIntro(root: HTMLElement, app: App, test: TestDefinition, onRun: (run: Run) => void): void {
  let mode = test.modes.find((m) => m.id === app.settings.lastModes[test.id]) ?? test.modes[0];
  const modeButtons = test.modes.map((m) =>
    h("button", { class: "choix", type: "button", "aria-pressed": String(m === mode), onclick: () => select(m) },
      h("strong", {}, m.label), h("span", { class: "discret" }, m.description)));
  const select = (m: Mode) => {
    mode = m;
    modeButtons.forEach((b, i) => b.setAttribute("aria-pressed", String(test.modes[i] === m)));
  };

  root.replaceChildren(h("section", { class: "page-test" },
    h("h1", {}, test.name),
    h("ul", { class: "consignes" }, ...test.instructions.map((i) => h("li", {}, i))),
    h("h2", {}, "Mode"),
    h("div", { class: "choix-liste" }, ...modeButtons),
    h("p", { class: "discret" }, `Appareil : ${app.settings.deviceName}. Les temps ne se comparent qu'entre sessions du même appareil. `,
      h("a", { href: href({ page: "settings" }) }, "Changer le nom")),
    h("div", { class: "actions" },
      h("button", { class: "bouton principal", type: "button", onclick: () => {
        app.updateSettings({ lastModes: { ...app.settings.lastModes, [test.id]: mode.id } });
        void runTest(root, app, test, mode, onRun);
      } }, "Commencer"),
      h("a", { class: "bouton", href: href({ page: "history", testId: test.id }) }, "Historique"),
    ),
  ));
}

async function runTest(root: HTMLElement, app: App, test: TestDefinition, mode: Mode, onRun: (run: Run) => void): Promise<void> {
  const area = h("div", { class: "zone-test" });
  const quit = h("button", { class: "bouton discret-bouton", type: "button" }, "Abandonner", h("span", { class: "clavier" }, " (Échap)"));
  root.replaceChildren(h("section", { class: "page-run" }, h("div", { class: "run-entete" }, h("span", {}, `${test.name} · ${mode.label}`), quit), area));

  const seed = randomSeed();
  const startedAt = new Date();
  const t0 = performance.now();
  const run = test.start(area, { modeId: mode.id, seed });
  onRun(run);
  quit.addEventListener("click", () => run.abort());
  const onKey = (e: KeyboardEvent) => e.code === "Escape" && run.abort();
  window.addEventListener("keydown", onKey);

  let outcome: TestOutcome;
  try {
    outcome = await run.done;
  } catch (error) {
    if (error instanceof AbortedError) {
      if (root.isConnected && root.contains(area)) showIntro(root, app, test, onRun);
      return;
    }
    throw error;
  } finally {
    window.removeEventListener("keydown", onKey);
  }

  const session: Session = {
    id: crypto.randomUUID(),
    testId: test.id,
    protocolVersion: test.protocolVersion,
    modeId: mode.id,
    startedAt: startedAt.toISOString(),
    durationMs: Math.round(performance.now() - t0),
    device: describeDevice(app.settings.deviceName),
    appVersion: __APP_VERSION__,
    seed,
    ...outcome,
  };
  // historique comparable : même test, mode, protocole et appareil
  const previous = (await app.store.list(test.id)).filter((s) =>
    s.modeId === mode.id && s.protocolVersion === test.protocolVersion && s.device.name === session.device.name && s.mainScore !== null);
  let saved = true;
  try {
    await app.store.add(session);
  } catch {
    saved = false;
  }
  showResult(root, app, test, mode, session, previous.map((s) => s.mainScore!), saved, onRun);
}

function showResult(root: HTMLElement, app: App, test: TestDefinition, mode: Mode, session: Session,
  previous: number[], saved: boolean, onRun: (run: Run) => void): void {
  const cmp = compareToHistory(session.mainScore, previous, mode.main.direction);
  const fmt = (v: number | null) => formatValue(v, mode.main);

  const notes: (string | HTMLElement)[] = [];
  if (cmp.isPersonalBest) notes.push(h("span", { class: "record" }, "Record personnel"));
  if (!cmp.reliable) notes.push(`Référence provisoire : ${cmp.previousCount} / ${RELIABLE_AFTER} sessions sur cet appareil (les premières montent surtout par habitude du test).`);
  if (!saved) notes.push(h("span", { class: "alerte" }, "Résultat NON enregistré : le stockage du navigateur a refusé."));
  if (saved && !app.persistent) notes.push(h("span", { class: "alerte" }, "Ce navigateur ne garde rien après fermeture : exporte tes résultats dans Réglages."));

  const shownMetrics = test.metrics.filter((m) => m.key !== mode.main.key);
  root.replaceChildren(h("section", { class: "page-resultat" },
    h("p", { class: "discret" }, `${test.name} · ${mode.label} · ${formatDuration(session.durationMs)}`),
    h("div", { class: "score-principal", title: mode.main.help ?? "" }, h("span", { class: "score-valeur" }, fmt(session.mainScore)), h("span", { class: "score-nom" }, mode.main.label)),
    h("div", { class: "comparaison" },
      tile("Ton meilleur avant", fmt(cmp.best)),
      tile("Médiane récente", fmt(cmp.recentMedian)),
      tile("Mieux que", cmp.rank === null ? "—" : `${Math.round(cmp.rank * 100)} % de tes sessions`),
    ),
    ...notes.map((n) => h("p", { class: "note" }, n)),
    h("h2", {}, "Détail"),
    h("table", { class: "mesures" }, h("tbody", {}, ...shownMetrics.map((m) =>
      h("tr", { title: m.help ?? "" }, h("th", {}, m.label, m.help ? h("span", { class: "aide" }, " ⓘ") : null), h("td", {}, formatValue(session.metrics[m.key], m)))))),
    h("div", { class: "actions" },
      h("button", { class: "bouton principal", type: "button", onclick: () => void runTest(root, app, test, mode, onRun) }, "Rejouer"),
      h("a", { class: "bouton", href: href({ page: "history", testId: test.id }) }, "Historique"),
      h("a", { class: "bouton", href: href({ page: "home" }) }, "Tous les tests"),
    ),
  ));
}
