import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getMessages } from './i18n/messages'
import { flightBadgeLabel } from './globe/flightBuilder'

describe('internal naming cleanup', () => {
  it('renames the npm package to the God of Wealth command', () => {
    const pkg = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8'))
    expect(pkg.name).toBe('god-of-wealth-flight-command')
    const lock = JSON.parse(readFileSync(resolve(process.cwd(), 'package-lock.json'), 'utf8'))
    expect(lock.name).toBe('god-of-wealth-flight-command')
  })

  it('renames the flight builder module', () => {
    expect(existsSync(resolve(process.cwd(), 'src/globe/flightBuilder.ts'))).toBe(true)
    expect(existsSync(resolve(process.cwd(), 'src/globe/sleighBuilder.ts'))).toBe(false)
    expect(flightBadgeLabel('zh')).toBe('财神-01')
    expect(flightBadgeLabel('en')).toBe('God of Wealth-01')
  })

  it('renames the callsign and ingot reserve message keys', () => {
    const zh = getMessages('zh')
    const en = getMessages('en')
    expect(zh.content.stage.callsign).toBe('财神-01')
    expect(en.content.stage.callsign).toBe('God of Wealth-01')
    expect(zh.content.hud.ingotReserve).toBe('金元宝储备')
    expect(en.content.hud.ingotReserve).toBe('Gold Ingot Reserve')
  })
})
