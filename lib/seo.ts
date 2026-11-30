import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "@/lib/locales"

export const SITE_URL = "https://datetime.app"

export function localeUrl(locale: string, path: string = ""): string {
  const cleanPath = path.replace(/^\/+/, "")
  if (locale === DEFAULT_LOCALE) {
    return cleanPath ? `${SITE_URL}/${cleanPath}` : SITE_URL
  }
  return cleanPath ? `${SITE_URL}/${locale}/${cleanPath}` : `${SITE_URL}/${locale}`
}

/** canonical + hreflang alternates (including x-default) for a locale-prefixed page. */
export function pageAlternates(path: string, locale: string) {
  const languages = Object.fromEntries(
    SUPPORTED_LOCALES.map((l) => [l, localeUrl(l, path)])
  ) as Record<string, string>
  languages["x-default"] = localeUrl(DEFAULT_LOCALE, path)

  return {
    canonical: localeUrl(locale, path),
    languages,
  }
}

/** canonical for English-only pages (prevents duplicate indexing across non-default locale prefixes). */
export function englishOnlyAlternates(path: string) {
  return {
    canonical: localeUrl(DEFAULT_LOCALE, path),
  }
}

/** Default social share image (1200x630). Regenerate with `node scripts/generate-og.js`. */
export const OG_IMAGES = [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: "datetime.app" }]
export const TWITTER_IMAGES = [`${SITE_URL}/og.png`]
