// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  // ─── i18n ────────────────────────────────────────────────
  // defaultLocale: 'es' → el idioma raíz NO lleva prefijo (/)
  // prefixDefaultLocale: false → /sobre-mi en vez de /es/sobre-mi
  // locales: ['es', 'en', 'ca'] → idiomas con prefijo: /en/ y /ca/
  i18n: {
    defaultLocale: "es",
    locales: ["es", "en", "ca"],
    routing: {
      prefixDefaultLocale: false,
    },
  },

  // ─── Dominio ─────────────────────────────────────────────
  // Para GitHub Pages en usuario.github.io → site sin base
  // Para usuario.github.io/repositorio → site + base: '/repositorio'
  // Cuando tengas dominio propio, cambia 'site' por 'https://tudominio.com'
  site: "https://vicdanweddfam.github.io",
  base: "/",

  // ─── Integraciones ──────────────────────────────────────
  integrations: [
    sitemap({
      // Sitemap multilingüe automático
      i18n: {
        defaultLocale: "es",
        locales: {
          es: "es-ES",
          en: "en-US",
          ca: "ca-ES",
        },
      },
    }),
  ],

  // ─── Vite plugins ───────────────────────────────────────
  vite: {
    // @ts-ignore — TailwindCSS v4 plugin type mismatch with Astro's internal Vite types
    plugins: [tailwindcss()],
  },

  // ─── Markdown ───────────────────────────────────────────
  markdown: {
    // Syntax highlighting para posts del blog
    shikiConfig: {
      theme: "github-dark",
    },
  },
});