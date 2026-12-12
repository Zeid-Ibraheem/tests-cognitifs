import { defineConfig } from "vitest/config";
import pkg from "./package.json" with { type: "json" };

export default defineConfig({
  base: "./", // chemins relatifs : marche à la racine comme dans un sous-dossier
  define: { __APP_VERSION__: JSON.stringify(pkg.version) }, // version : seulement dans package.json
  test: { include: ["src/**/*.test.ts"] },
});
