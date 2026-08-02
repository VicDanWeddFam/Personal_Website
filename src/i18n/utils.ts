/**
 * Utilidades de internacionalización (i18n).
 *
 * Carga los diccionarios JSON según el idioma y expone helpers para:
 * - Obtener el idioma actual desde la URL de Astro
 * - Obtener traducciones con tipado (básico)
 * - Construir rutas localizadas
 * - Obtener el nombre del idioma en su propio idioma
 */

// Importamos los JSON como módulos — Astro/Vite los resuelve
import es from "./es.json";
import en from "./en.json";
import ca from "./ca.json";

/** Idiomas soportados */
export type Locale = "es" | "en" | "ca";

/** Diccionarios tipados — claves planas con string o subobjetos */
const dictionaries: Record<Locale, typeof es> = { es, en, ca };

/**
 * Lista de idiomas con su código y nombre nativo,
 * para usar en el selector de idioma y en hreflang.
 */
export const LANGUAGES: { code: Locale; name: string }[] = [
  { code: "en", name: "English" },
  { code: "es", name: "Español" },
  { code: "ca", name: "Valencià/Català" },
];

/**
 * Devuelve el diccionario de traducciones para un idioma dado.
 * Si el idioma no existe, devuelve español como fallback.
 */
export function getDictionary(locale: Locale): typeof es {
  return dictionaries[locale] ?? dictionaries.es;
}

/**
 * Construye una ruta con prefijo de idioma.
 *
 * Reglas:
 * - Si el locale es 'es' (default, sin prefijo): /ruta
 * - Si el locale es 'en' o 'ca': /en/ruta o /ca/ruta
 * - Si la ruta está vacía: / (o /en/, /ca/)
 *
 * @param locale - Código de idioma
 * @param path - Ruta sin prefijo de idioma (ej: 'sobre-mi')
 * @returns Ruta completa con prefijo correcto
 *
 * @example
 *   getLocalizedPath('es', 'sobre-mi')   // '/sobre-mi'
 *   getLocalizedPath('en', 'about')      // '/en/about'
 *   getLocalizedPath('ca', '')           // '/ca'
 */
export function getLocalizedPath(locale: Locale, path: string = ""): string {
  // Limpiamos barras iniciales/finales
  const cleanPath = path.replace(/^\/+|\/+$/g, "");

  if (locale === "es") {
    return cleanPath ? `/${cleanPath}` : "/";
  }

  return cleanPath ? `/${locale}/${cleanPath}` : `/${locale}`;
}

/**
 * Extrae el idioma de la URL actual de Astro.
 * Analiza Astro.url.pathname para determinar el locale.
 *
 * @param pathname - Astro.url.pathname
 * @returns El código de idioma ('es', 'en', 'ca')
 */
export function getLocaleFromPath(pathname: string): Locale {
  const segments = pathname.replace(/^\/+|\/+$/g, "").split("/");

  if (segments[0] === "en") return "en";
  if (segments[0] === "ca") return "ca";
  return "es";
}

/**
 * Traduce una ruta de página entre idiomas.
 * Usa un mapa de equivalencias para las rutas principales.
 * Para el blog y rutas dinámicas, hace un mapeo simple.
 */
const ROUTE_MAP: Record<Locale, Record<string, string>> = {
  es: {
    about: "sobre-mi",
    experience: "experiencia",
    projects: "proyectos",
    education: "formacion",
    blog: "blog",
    contact: "contacto",
  },
  en: {
    "sobre-mi": "about",
    experiencia: "experience",
    proyectos: "projects",
    formacion: "education",
    blog: "blog",
    contacto: "contact",
    contacte: "contact",
  },
  ca: {
    "sobre-mi": "sobre-mi",
    about: "sobre-mi",
    experiencia: "experiencia",
    experience: "experiencia",
    proyectos: "projectes",
    projects: "projectes",
    formacion: "formacio",
    education: "formacio",
    blog: "blog",
    contacto: "contacte",
    contact: "contacte",
  },
};

/**
 * Dada una ruta actual y el locale al que cambiar, devuelve la ruta traducida.
 * Si no encuentra equivalencia, devuelve la ruta raíz del idioma.
 */
export function getTranslatedPath(
  currentPath: string,
  targetLocale: Locale
): string {
  // Quitamos el prefijo de idioma actual
  const currentLocale = getLocaleFromPath(currentPath);
  const pathWithoutLocale = currentPath
    .replace(new RegExp(`^/${currentLocale === "es" ? "" : currentLocale}/?`), "/")
    .replace(/\/$/, "") || "/";

  // Extraemos el slug de la ruta
  const slug = pathWithoutLocale.replace(/^\//, "").split("/")[0];

  if (!slug || slug === "") {
    return getLocalizedPath(targetLocale);
  }

  // Buscamos la traducción
  const translatedSlug =
    ROUTE_MAP[targetLocale]?.[slug] ?? slug;

  // Manejo especial para blog/[slug] — el slug del post no se traduce
  if (slug === "blog" && pathWithoutLocale.split("/").length > 1) {
    const postSlug = pathWithoutLocale.split("/").slice(1).join("/");
    return getLocalizedPath(targetLocale, `blog/${postSlug}`);
  }

  return getLocalizedPath(targetLocale, translatedSlug);
}