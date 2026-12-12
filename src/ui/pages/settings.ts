// Réglages : nom de l'appareil, export / import, effacement, à propos.
import { backupFileName, createBackup, parseBackup } from "../../storage/backup";
import type { Page } from "../app";
import { h } from "../../core/dom";
import { confirmButton } from "../widgets";

export const settingsPage: Page = (root, app) => {
  const message = h("p", { class: "note", "aria-live": "polite" });
  const say = (text: string, error = false) => {
    message.textContent = text;
    message.classList.toggle("alerte", error);
  };

  const nameInput = h("input", { type: "text", value: app.settings.deviceName, maxlength: 40, autocomplete: "off" });
  const saveName = () => {
    const name = nameInput.value.trim();
    if (!name) return say("Le nom ne peut pas être vide.", true);
    app.updateSettings({ deviceName: name });
    say(`Appareil renommé : ${name}. Les prochaines sessions seront rangées sous ce nom.`);
  };

  const exportData = async () => {
    const sessions = await app.store.list();
    const blob = new Blob([JSON.stringify(createBackup(sessions), null, 2)], { type: "application/json" });
    const a = h("a", { href: URL.createObjectURL(blob), download: backupFileName() });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    say(`${sessions.length} session(s) exportée(s).`);
  };

  const fileInput = h("input", { type: "file", accept: "application/json,.json", hidden: true });
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    fileInput.value = "";
    if (!file) return;
    try {
      const sessions = parseBackup(await file.text());
      const added = await app.store.importMany(sessions);
      say(`${added} session(s) ajoutée(s), ${sessions.length - added} déjà présente(s).`);
    } catch (error) {
      say(error instanceof Error ? error.message : "Import impossible.", true);
    }
  });

  root.replaceChildren(h("section", { class: "page-reglages" },
    h("h1", {}, "Réglages"),
    message,

    h("h2", {}, "Appareil"),
    h("p", { class: "discret" }, "Chaque session est rangée sous ce nom. Les temps de réaction dépendent de l'écran, de la souris ou du tactile : on ne compare que des sessions du même appareil."),
    h("div", { class: "ligne" }, nameInput, h("button", { class: "bouton", type: "button", onclick: saveName }, "Enregistrer")),

    h("h2", {}, "Sauvegarde"),
    h("p", { class: "discret" }, app.persistent
      ? "Tes résultats sont dans ce navigateur. Vider ses données les efface : exporte de temps en temps."
      : "Ce navigateur ne garde rien après fermeture : exporte avant de partir."),
    h("div", { class: "actions" },
      h("button", { class: "bouton", type: "button", onclick: () => void exportData() }, "Exporter (JSON)"),
      h("button", { class: "bouton", type: "button", onclick: () => fileInput.click() }, "Importer"),
      fileInput,
    ),

    h("h2", {}, "Tout effacer"),
    h("div", { class: "actions" },
      confirmButton("Effacer toutes les sessions", async () => {
        await app.store.clear();
        say("Toutes les sessions sont effacées.");
      }, "bouton danger"),
    ),

    h("h2", {}, "À propos"),
    h("p", { class: "discret" }, `Version ${__APP_VERSION__}. Code sous licence MIT. Liste de mots tirée de Lexique 3.83 (New, Pallier et al., www.lexique.org), licence CC BY-SA 4.0. Les méthodes utilisées sont expliquées dans le dossier docs/ du dépôt.`),
  ));
};
