// Navigation par l'adresse (#/…) : marche sur n'importe quel hébergement statique.

export type Route =
  | { page: "home" }
  | { page: "test"; testId: string }
  | { page: "history"; testId: string }
  | { page: "settings" };

export function parseRoute(hash: string): Route {
  const [, page, id] = hash.replace(/^#/, "").split("/");
  if (page === "test" && id) return { page: "test", testId: decodeURIComponent(id) };
  if (page === "historique" && id) return { page: "history", testId: decodeURIComponent(id) };
  if (page === "reglages") return { page: "settings" };
  return { page: "home" };
}

export function href(route: Route): string {
  switch (route.page) {
    case "home": return "#/";
    case "test": return `#/test/${encodeURIComponent(route.testId)}`;
    case "history": return `#/historique/${encodeURIComponent(route.testId)}`;
    case "settings": return "#/reglages";
  }
}
