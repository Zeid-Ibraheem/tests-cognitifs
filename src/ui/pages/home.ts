// Accueil : la liste des tests, comme un tableau d'instruments (dernier score + mini-courbe).
import { h } from "../../core/dom";
import type { Session, TestDefinition } from "../../core/types";
import { TESTS } from "../../tests/catalog";
import type { Page } from "../app";
import { formatValue } from "../format";
import { href } from "../router";
import { icon, sparkline } from "../sparkline";

export const homePage: Page = (root, app) => {
  const list = h("div", { class: "liste-tests" });
  root.replaceChildren(
    h("section", { class: "accueil" },
      h("h1", { class: "titre-accueil" }, "Tes réflexes et ta mémoire, mesurés comme en labo."),
      h("p", { class: "chapo" }, "Choisis un test. Chaque résultat reste sur cet appareil et s'ajoute à ta courbe de progression."),
    ),
    list,
  );

  void app.store.list().then((sessions) => {
    for (const category of [...new Set(TESTS.map((t) => t.category))]) {
      list.append(h("h2", { class: "categorie" }, category));
      for (const test of TESTS.filter((t) => t.category === category)) {
        list.append(row(test, sessions.filter((s) => s.testId === test.id)));
      }
    }
  });
};

function row(test: TestDefinition, sessions: Session[]): HTMLElement {
  const last = sessions.at(-1);
  const mode = last ? test.modes.find((m) => m.id === last.modeId) : undefined;
  const sameMode = mode
    ? sessions.filter((s) => s.modeId === mode.id && s.device.name === last!.device.name && s.mainScore !== null).slice(-12)
    : [];

  return h("a", { class: "ligne-test", href: href({ page: "test", testId: test.id }) },
    icon(test.icon),
    h("span", { class: "ligne-texte" },
      h("span", { class: "ligne-nom" }, test.name),
      h("span", { class: "ligne-resume" }, test.summary)),
    mode
      ? h("span", { class: "ligne-score", title: `Dernier résultat, mode ${mode.label.toLowerCase()}` },
        sparkline(sameMode.map((s) => s.mainScore!), mode.main.direction),
        h("span", { class: "ligne-valeur" }, formatValue(last!.mainScore, mode.main)))
      : h("span", { class: "ligne-score vide" }, "À faire"),
  );
}
