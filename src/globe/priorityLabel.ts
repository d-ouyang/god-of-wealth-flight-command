import type { Locale } from '../i18n/locale'
import { getMessages } from '../i18n/messages'
import { localizeCity } from '../data/worldCities'
import type { Priority } from '../store/flightStore'

const shorten = (value: string, limit: number) =>
  Array.from(value).length > limit
    ? Array.from(value)
        .slice(0, limit - 1)
        .join('') + '…'
    : value

export function priorityBeaconLabel(priority: Priority, locale: Locale, small = false) {
  const city = localizeCity(priority.city, locale)
  const copy = getMessages(locale).content.stage
  const recipient = shorten(priority.recipient, small ? 9 : 16)
  const name = shorten(city.name, small ? 10 : 18)
  if (locale === 'en') return `${name} · ${copy.for.toUpperCase()} ${recipient.toUpperCase()}`
  return `${name} · ${copy.for} ${recipient.toUpperCase()}`
}
