import { describe, expect, it } from 'vitest'
import { defaultPriorityFor, isUnlockedDefault } from './flightStore'

describe('default priority copy', () => {
  it('uses Chinese gift and note by default locale helpers', () => {
    const zh = defaultPriorityFor('zh')
    const en = defaultPriorityFor('en')
    expect(zh.recipient).toBe('欧阳')
    expect(zh.city.code).toBe('SHA')
    expect(zh.city.name).toBe('上海')
    expect(en.city.code).toBe('SHA')
    expect(en.city.name).toBe('Shanghai')
    expect(zh.gift).toBe('老婆的冰激凌和念念的玩偶')
    expect(zh.note).toBe('今夜月色真美')
    expect(en.recipient).toBe('Ouyang')
    expect(en.gift).toBe('老婆的冰激凌和念念的玩偶')
    expect(en.note).toBe('今夜月色真美')
  })

  it('switches only the default recipient spelling with locale', () => {
    expect(defaultPriorityFor('zh').recipient).toBe('欧阳')
    expect(defaultPriorityFor('en').recipient).toBe('Ouyang')
    expect(defaultPriorityFor('zh').gift).toBe(defaultPriorityFor('en').gift)
    expect(defaultPriorityFor('zh').note).toBe(defaultPriorityFor('en').note)
    expect(
      isUnlockedDefault(
        { ...defaultPriorityFor('zh'), gift: '手写星图' },
        'zh',
      ),
    ).toBe(false)
  })

  it('treats the built-in mission as unlocked default', () => {
    expect(isUnlockedDefault(defaultPriorityFor('zh'), 'zh')).toBe(true)
    expect(
      isUnlockedDefault(
        { ...defaultPriorityFor('zh'), gift: '手写星图' },
        'zh',
      ),
    ).toBe(false)
  })
})
