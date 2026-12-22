export type Locale = 'zh' | 'en'

export const DEFAULT_LOCALE: Locale = 'zh'
export const LOCALE_STORAGE_KEY = 'santa.locale'

export function isLocale(value: unknown): value is Locale {
  return value === 'zh' || value === 'en'
}

export function readLocale(): Locale {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY)
    return isLocale(stored) ? stored : DEFAULT_LOCALE
  } catch {
    return DEFAULT_LOCALE
  }
}

export function writeLocale(locale: Locale) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    // Preference storage can be blocked; the in-memory locale still applies.
  }
}

export function documentLang(locale: Locale) {
  return locale === 'zh' ? 'zh-CN' : 'en'
}

export function applyDocumentLocale(locale: Locale, title: string) {
  document.documentElement.lang = documentLang(locale)
  document.title = title
}
