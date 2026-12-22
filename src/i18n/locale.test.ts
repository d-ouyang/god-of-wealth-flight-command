import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, readLocale, writeLocale } from './locale'

describe('locale preference', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('defaults to zh when no preference is stored', () => {
    expect(DEFAULT_LOCALE).toBe('zh')
    expect(readLocale()).toBe('zh')
  })

  it('does not follow the browser language', () => {
    Object.defineProperty(window.navigator, 'language', { configurable: true, value: 'en-US' })
    expect(readLocale()).toBe('zh')
  })

  it('returns en after the visitor stores an English preference', () => {
    writeLocale('en')
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('en')
    expect(readLocale()).toBe('en')
  })
})
