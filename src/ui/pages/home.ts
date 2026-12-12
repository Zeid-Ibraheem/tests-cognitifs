// Accueil : tous les tests, rangés par catégorie, avec le dernier score.
import type { Session } from "../../core/types";
import { TESTS } from "../../tests/catalog";
import type { Page } from "../app";
import { h } from "../../core/dom";
import { formatDate, formatValue } from "../format";
import { href } from "../router";

export const homePage: Page = (root, app) => {
  const grid = h("div", { class: "grille" });
  root.replaceChildren(
    h("section", { class: "intro" },
      h("h1", {}, "Tests cognitifs"),
      h("p", { class: "discret" }, "Réflexes et mémoire, mesurés avec des méthodes de la recherche. Tes résultats restent dans ce navigateur."),
    ),
    grid,
  );

  void app.store.list().then((sessions) => {
    const categories = [...new Set(TESTS.map((t) => t.category))];
    for (const category of categories) {
      grid.append(h("h2", { class: "categorie" }, category));
      for (const test of TESTS.filter((t) => t.category === category)) {
        const last: Session | undefined = sessions.filter((s) => s.testId === test.id).at(-1);
        const mode = last && test.modes.find((m) => m.id === last.modeId);
        grid.append(h("article", { class: "carte" },
          h("h3", {}, test.name),
          h("p", { class: "discret" }, test.summary),
          mode
            ? h("p", { class: "dernier" }, `Dernier (${mode.label.toLowerCase()}) : `,
              h("strong", {}, formatValue(last.mainScore, mode.main)), h("span", { class: "discret" }, ` · ${formatDate(last.startedAt)}`))
            : h("p", { class: "dernier discret" }, "Pas encore de résultat"),
          h("div", { class: "actions" },
            h("a", { class: "bouton principal", href: href({ page: "test", testId: test.id }) }, "Commencer"),
            h("a", { class: "bouton", href: href({ page: "history", testId: test.id }) }, "Historique"),
          ),
        ));
      }
    }
  });
};
