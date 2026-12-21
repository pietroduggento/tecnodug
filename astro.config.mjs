import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// SITE e BASE vengono impostati dal workflow di GitHub Pages.
// Con un dominio tuo (es. https://tecnodug.it) imposta SITE e lascia BASE vuoto.
export default defineConfig({
  site: process.env.SITE || "https://tuo-utente.github.io",
  base: process.env.BASE || "/",
  trailingSlash: "always",
  integrations: [sitemap()],
  build: { inlineStylesheets: "auto" },
  prefetch: { prefetchAll: true },
});
