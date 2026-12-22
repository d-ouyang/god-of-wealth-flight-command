import { createContext, useContext, type ReactNode } from 'react'
import type { Locale } from './locale'
import { getMessages, type Messages } from './messages'

type LocaleValue = {
  locale: Locale
  messages: Messages
  setLocale: (locale: Locale) => void
}

const LocaleContext = createContext<LocaleValue | null>(null)

export function LocaleProvider({
  locale,
  setLocale,
  children,
}: {
  locale: Locale
  setLocale: (locale: Locale) => void
  children: ReactNode
}) {
  return (
    <LocaleContext.Provider value={{ locale, messages: getMessages(locale), setLocale }}>
      {children}
    </LocaleContext.Provider>
  )
}

export function useLocale() {
  const value = useContext(LocaleContext)
  if (!value) throw new Error('LocaleProvider missing')
  return value
}
