// Historique d'un test : courbe de progression et liste des sessions, par mode et par appareil.
import type { Mode, Session } from "../../core/types";
import { median } from "../../stats/descriptive";
import { findTest } from "../../tests/catalog";
import type { Page } from "../app";
import { progressChart } from "../chart";
import { h } from "../../core/dom";
import { formatDate, formatDuration, formatValue } from "../format";
import { href } from "../router";
import { confirmButton, tile } from "../widgets";

export function historyPage(testId: string): Page {
  return (root, app) => {
    const test = findTest(testId);
    if (!test) {
      root.replaceChildren(h("p", {}, "Test inconnu. ", h("a", { href: "#/" }, "Retour aux tests")));
      return;
    }
    let destroyChart: (() => void) | undefined;
    let all: Session[] = [];
    let mode: Mode = test.modes.find((m) => m.id === app.settings.lastModes[test.id]) ?? test.modes[0];
    let device = app.settings.deviceName;

    const filters = h("div", { class: "filtres" });
    const chartBox = h("div", { class: "graphique" });
    const summary = h("div", { class: "tuiles" });
    const table = h("div", {});
    root.replaceChildren(h("section", { class: "page-simple" },
      h("h1", {}, `${test.name} : toutes les sessions`),
      filters, summary, chartBox, table,
      h("div", { class: "actions" },
        h("a", { class: "bouton principal", href: href({ page: "test", testId: test.id }) }, "Faire le test"),
        h("a", { class: "bouton", href: href({ page: "home" }) }, "Tous les tests")),
    ));

    const render = () => {
      destroyChart?.();
      destroyChart = undefined;
      const devices = [...new Set([app.settings.deviceName, ...all.map((s) => s.device.name)])];
      const rows = all.filter((s) => s.modeId === mode.id && s.device.name === device);
      const scored = rows.filter((s) => s.mainScore !== null);
      const fmt = (v: number | null) => formatValue(v, mode.main);

      filters.replaceChildren(
        h("div", { class: "segment" }, ...test.modes.map((m) =>
          h("button", { type: "button", class: "segment-choix", "aria-pressed": String(m === mode), onclick: () => { mode = m; render(); } }, m.label))),
        h("label", { class: "discret" }, "Appareil ",
          h("select", { onchange: (e: Event) => { device = (e.target as HTMLSelectElement).value; render(); } },
            ...devices.map((d) => { const o = h("option", { value: d }, d); o.selected = d === device; return o; }))),
      );

      const values = scored.map((s) => s.mainScore!);
      const higher = mode.main.direction === "higher";
      summary.replaceChildren(
        tile("Sessions", String(rows.length)),
        tile("Meilleur", fmt(values.length ? (higher ? Math.max(...values) : Math.min(...values)) : null)),
        tile("Médiane des 10 dernières", fmt(median(values.slice(-10)))),
      );

      if (scored.length >= 2) {
        chartBox.replaceChildren();
        destroyChart = progressChart(chartBox, scored.map((s) => ({ date: s.startedAt, value: s.mainScore! })), mode.main);
      } else {
        chartBox.replaceChildren(h("p", { class: "discret" }, "La courbe s'affiche dès la deuxième session dans ce mode, sur cet appareil."));
      }

      table.replaceChildren(rows.length === 0 ? h("p", { class: "discret" }, "Aucune session dans ce mode sur cet appareil.") :
        h("table", { class: "sessions" },
          h("thead", {}, h("tr", {}, h("th", {}, "Date"), h("th", {}, mode.main.label), h("th", {}, "Durée"), h("th", {}, ""))),
          h("tbody", {}, ...[...rows].reverse().map((s) => h("tr", {},
            h("td", {}, formatDate(s.startedAt)),
            h("td", {}, fmt(s.mainScore)),
            h("td", {}, formatDuration(s.durationMs)),
            h("td", {}, confirmButton("Supprimer", async () => { await app.store.remove(s.id); await load(); })),
          )))));
    };

    const load = async () => {
      all = await app.store.list(test.id);
      if (root.isConnected) render();
    };
    void load();
    return () => destroyChart?.();
  };
}
