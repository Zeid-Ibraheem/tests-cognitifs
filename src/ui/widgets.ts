// Petits éléments d'interface réutilisés par plusieurs pages.
import { h } from "../core/dom";

export function tile(label: string, value: string): HTMLElement {
  return h("div", { class: "tuile" }, h("span", { class: "discret" }, label), h("strong", {}, value));
}

// action destructive en deux temps (pas de fenêtre de confirmation du navigateur)
export function confirmButton(label: string, onConfirm: () => Promise<void> | void, className = "lien-danger"): HTMLButtonElement {
  let armed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const btn = h("button", { type: "button", class: className }, label);
  btn.addEventListener("click", () => {
    if (!armed) {
      armed = true;
      btn.textContent = "Confirmer ?";
      timer = setTimeout(() => { armed = false; btn.textContent = label; }, 3000);
      return;
    }
    clearTimeout(timer);
    armed = false;
    btn.textContent = label;
    void onConfirm();
  });
  return btn;
}
