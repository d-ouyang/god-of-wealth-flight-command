import { cityContent, content, exportContent, plannerContent } from '../content'
import type { Locale } from './locale'
import { zhCityNames, zhContent, zhExportContent, zhPlannerContent } from './zh'

export function pickText(locale: Locale, zh: string, en: string) {
  if (locale === 'zh' && zh.trim()) return zh
  return en
}

function zhCities() {
  const localized = { ...cityContent } as Record<string, readonly [string, string, string, string]>
  for (const [code, entry] of Object.entries(cityContent)) {
    const zh = zhCityNames[code]
    localized[code] = zh ? [zh[0], zh[1], entry[2], zh[2]] : entry
  }
  return localized as typeof cityContent
}

const catalogs = {
  en: { content, plannerContent, exportContent, cityContent },
  zh: {
    content: zhContent,
    plannerContent: zhPlannerContent,
    exportContent: zhExportContent,
    cityContent: zhCities(),
  },
} as const

export function getMessages(locale: Locale) {
  return catalogs[locale] ?? catalogs.en
}

export type Messages = ReturnType<typeof getMessages>
