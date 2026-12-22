import { describe, expect, it } from 'vitest'
import { applyDocumentLocale } from './locale'

describe('document locale markers', () => {
  it('sets Chinese title and lang', () => {
    applyDocumentLocale('zh', '财神除夕指挥中心')
    expect(document.title).toBe('财神除夕指挥中心')
    expect(document.documentElement.lang).toBe('zh-CN')
  })

  it('sets English title and lang', () => {
    applyDocumentLocale('en', "God of Wealth New Year's Eve Command")
    expect(document.title).toBe("God of Wealth New Year's Eve Command")
    expect(document.documentElement.lang).toBe('en')
  })
})
