import { describe, expect, it } from 'vitest'
import { applyDocumentLocale } from './locale'

describe('document locale markers', () => {
  it('sets Chinese title and lang', () => {
    applyDocumentLocale('zh', '北极星飞行指挥中心')
    expect(document.title).toBe('北极星飞行指挥中心')
    expect(document.documentElement.lang).toBe('zh-CN')
  })

  it('sets English title and lang', () => {
    applyDocumentLocale('en', 'Northstar Flight Command')
    expect(document.title).toBe('Northstar Flight Command')
    expect(document.documentElement.lang).toBe('en')
  })
})
