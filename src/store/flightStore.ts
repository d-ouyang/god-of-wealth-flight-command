import { customCity, localizeCity, selectableCities, shanghai, type City } from '../data/worldCities'
import type { Locale } from '../i18n/locale'
import { readLocale } from '../i18n/locale'
import { getMessages } from '../i18n/messages'

export type Priority = { recipient: string; city: City; gift: string; note: string }

export function defaultPriorityFor(locale: Locale): Priority {
  const initial = getMessages(locale).plannerContent.initial
  return {
    recipient: initial.recipient,
    city: localizeCity(shanghai, locale),
    gift: initial.gift,
    note: initial.note,
  }
}

export function isUnlockedDefault(priority: Priority, locale: Locale) {
  const baseline = defaultPriorityFor(locale)
  return (
    priority.recipient === baseline.recipient &&
    priority.city.code === baseline.city.code &&
    priority.gift === baseline.gift &&
    priority.note === baseline.note
  )
}

export const defaultPriority: Priority = defaultPriorityFor('en')
export const priorityLimits = { recipient: 64, city: 80, gift: 140, note: 280 } as const

function encode(priority: Priority): string {
  const { recipient, city, gift, note } = priority
  const destination = city.code === 'CST' ? [city.name, city.lat, city.lng] : city.code
  const bytes = new TextEncoder().encode(JSON.stringify([recipient, destination, gift, note]))
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

function hasText(value: unknown, limit: number, optional = false): value is string {
  return typeof value === 'string' && value.length <= limit && (optional || !!value.trim())
}

function decodeCity(value: unknown): City | undefined {
  if (!Array.isArray(value)) return selectableCities.find((city) => city.code === value)
  const [name, lat, lng] = value
  if (
    !hasText(name, priorityLimits.city) ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  )
    return
  return customCity(name.trim(), lat, lng)
}

export function readPriority(): Priority {
  const hash = window.location.hash
  if (!hash.startsWith('#gift=') || hash.length > 8192) return defaultPriorityFor(readLocale())
  try {
    const binary = atob(hash.slice(6).replace(/-/g, '+').replace(/_/g, '/'))
    const data: unknown = JSON.parse(
      new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0))),
    )
    if (!Array.isArray(data)) return defaultPriorityFor(readLocale())
    const [recipient, destination, gift, note] = data
    const city = decodeCity(destination)
    if (
      !city ||
      !hasText(recipient, priorityLimits.recipient) ||
      !hasText(gift, priorityLimits.gift) ||
      !hasText(note, priorityLimits.note, true)
    )
      return defaultPriorityFor(readLocale())
    return { recipient: recipient.trim(), city, gift: gift.trim(), note: note.trim() }
  } catch {
    return defaultPriorityFor(readLocale())
  }
}

export function shareURL(priority: Priority): string {
  const url = new URL(window.location.href)
  url.hash = 'gift=' + encode(priority)
  return url.href
}

export function savePriority(priority: Priority): string {
  const url = shareURL(priority)
  try {
    window.history.replaceState(window.history.state, '', url)
  } catch {
    window.location.hash = new URL(url).hash
  }
  return url
}

export async function copyLink(url: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url)
      return true
    }
  } catch {
    // Older browsers and embedded previews can block async clipboard access.
  }
  const field = document.createElement('textarea')
  field.value = url
  field.setAttribute('readonly', '')
  field.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none'
  const previous = document.activeElement
  document.body.append(field)
  try {
    field.focus()
    field.select()
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    field.remove()
    if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
  }
}
