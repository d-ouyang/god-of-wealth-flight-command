import { describe, expect, it } from 'vitest'
import { getMessages, pickText } from './messages'

describe('bilingual messages', () => {
  it('returns Chinese command copy for zh', () => {
    const zh = getMessages('zh')
    expect(zh.content.command.title).toBe('北极星飞行指挥中心')
    expect(zh.content.command.short).toBe('北极星')
    expect(zh.content.command.schedule).not.toBe('Schedule City')
  })

  it('returns English command copy for en', () => {
    const en = getMessages('en')
    expect(en.content.command.title).toBe('Northstar Flight Command')
    expect(en.content.command.schedule).toBe('Schedule City')
  })

  it('falls back to English when a Chinese string is missing', () => {
    expect(pickText('zh', '', 'Schedule City')).toBe('Schedule City')
    expect(pickText('zh', '定制城市', 'Schedule City')).toBe('定制城市')
  })

  it('keeps instrument tokens untranslated', () => {
    const zh = getMessages('zh')
    expect(zh.content.hud.mach).toBe('Mach')
    expect(zh.content.hud.eta).toBe('ETA')
    expect(zh.content.stage.sleigh).toBe('SANTA-01')
    expect(zh.content.hud.feet).toBe('ft')
    expect(zh.content.hud.range).toBe('500 NM')
    expect(zh.exportContent.artwork.online).toBe('LIVE')
  })

  it('translates radar directions in Chinese', () => {
    const zh = getMessages('zh')
    expect(zh.content.hud.north).toBe('北')
    expect(zh.content.hud.east).toBe('东')
    expect(zh.content.hud.south).toBe('南')
    expect(zh.content.hud.west).toBe('西')
  })

  it('uses confirmed default gift and note copy', () => {
    expect(getMessages('zh').plannerContent.initial.gift).toBe('木质天文望远镜与热可可礼盒')
    expect(getMessages('zh').plannerContent.initial.note).toBe('抬头寻找天上的金色轨迹。圣诞快乐！')
    expect(getMessages('en').plannerContent.initial.gift).toBe('Wooden Astronomy Telescope & Cocoa Kit')
    expect(getMessages('zh').plannerContent.initial.recipient).toBe('Leo')
  })

  it('localizes Toronto and keeps Reykjavik greeting', () => {
    expect(getMessages('zh').cityContent.YYZ[0]).toBe('多伦多')
    expect(getMessages('en').cityContent.YYZ[0]).toBe('Toronto')
    expect(getMessages('zh').cityContent.REK[2]).toBe('Gleðileg jól!')
  })

  it('localizes custom city placeholders', () => {
    expect(getMessages('zh').plannerContent.custom.greeting).toBe('圣诞快乐！')
    expect(getMessages('en').plannerContent.custom.greeting).toBe('Merry Christmas!')
  })

  it('uses Chinese certificate ritual words and filenames', () => {
    const zh = getMessages('zh').exportContent
    expect(zh.artwork.title).toBe('飞行放行')
    expect(zh.artwork.signature).toBe('圣诞老人')
    expect(zh.artwork.stamp).toBe('已放行')
    expect(zh.artwork.seal).toBe('北极')
    expect(zh.certificateFile).toBe('北极飞行放行证书')
    expect(zh.filmFile).toBe('雪橇拦截')
  })
})
