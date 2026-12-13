// Accueil : bandeau d'accroche, puis tous les tests en cartes avec ton record bien visible.
import { h } from "../../core/dom";
import type { Session, TestDefinition } from "../../core/types";
import { TESTS } from "../../tests/catalog";
import type { Page } from "../app";
import { formatValue } from "../format";
import { href } from "../router";
import { icon, sparkline } from "../sparkline";

export const homePage: Page = (root, app) => {
  const grid = h("div", { class: "grille-tests" });
  const first = TESTS[0];
  root.replaceChildren(
    h("section", { class: "bandeau accueil" },
      h("div", { class: "bandeau-contenu" },
        icon('<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>', "icone-bandeau"),
        h("h1", { class: "titre-bandeau" }, "Tests cognitifs"),
        h("p", { class: "sous-bandeau" }, "Mesure tes réflexes et ta mémoire en quelques minutes. Tes scores restent sur ton appareil."),
        h("a", { class: "bouton jaune grand", href: href({ page: "test", testId: first.id }) }, "Commencer"),
      )),
    h("section", { class: "contenu" }, grid),
  );

  void app.store.list().then((sessions) => {
    grid.replaceChildren(...TESTS.map((t) => card(t, sessions.filter((s) => s.testId === t.id), app.settings.deviceName)));
  });
};

function card(test: TestDefinition, sessions: Session[], device: string): HTMLElement {
  const last = sessions.at(-1);
  const mode = last ? test.modes.find((m) => m.id === last.modeId) : undefined;
  const comparable = mode
    ? sessions.filter((s) => s.modeId === mode.id && s.device.name === device && s.mainScore !== null)
    : [];
  const values = comparable.map((s) => s.mainScore!);
  const best = mode && values.length ? (mode.main.direction === "higher" ? Math.max(...values) : Math.min(...values)) : null;

  return h("a", { class: "carte-test", href: href({ page: "test", testId: test.id }) },
    h("span", { class: "pastille-icone" }, icon(test.icon)),
    h("h2", { class: "carte-titre" }, test.name),
    h("p", { class: "carte-resume" }, test.summary),
    mode && best !== null
      ? h("div", { class: "carte-pied" },
        h("span", { class: "record" }, h("span", { class: "record-nom" }, "Record"), h("strong", {}, formatValue(best, mode.main))),
        sparkline(values.slice(-12), mode.main.direction))
      : h("div", { class: "carte-pied" }, h("span", { class: "a-jouer" }, "Pas encore joué")),
  );
}
