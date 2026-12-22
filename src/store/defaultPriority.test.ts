import { describe, expect, it } from 'vitest'
import { defaultPriorityFor, isUnlockedDefault } from './flightStore'

describe('default priority copy', () => {
  it('uses Chinese gift and note by default locale helpers', () => {
    const zh = defaultPriorityFor('zh')
    expect(zh.recipient).toBe('Leo')
    expect(zh.city.code).toBe('YYZ')
    expect(zh.gift).toBe('木质天文望远镜与热可可礼盒')
    expect(zh.note).toBe('抬头寻找天上的金色轨迹。圣诞快乐！')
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
