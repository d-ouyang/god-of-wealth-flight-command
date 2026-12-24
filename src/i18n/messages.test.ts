import { describe, expect, it } from 'vitest'
import { getMessages, pickText } from './messages'

describe('bilingual messages', () => {
  it('returns Chinese command copy for zh', () => {
    const zh = getMessages('zh')
    expect(zh.content.command.title).toBe('财神除夕指挥中心')
    expect(zh.content.command.short).toBe('财神')
    expect(zh.content.command.schedule).not.toBe('Schedule City')
  })

  it('returns English command copy for en', () => {
    const en = getMessages('en')
    expect(en.content.command.title).toBe("God of Wealth New Year's Eve Command")
    expect(en.content.command.short).toBe('God of Wealth')
    expect(en.content.command.title).not.toContain('Caishen')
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
    expect(zh.content.stage.callsign).toBe('财神-01')
    expect(getMessages('en').content.stage.callsign).toBe('God of Wealth-01')
    expect(zh.content.hud.feet).toBe('ft')
    expect(zh.content.hud.range).toBe('500 NM')
    expect(zh.exportContent.artwork.online).toBe('LIVE')
  })

  it('uses New Year Eve flight and zenith camera copy', () => {
    const zh = getMessages('zh')
    const en = getMessages('en')
    expect(zh.content.stage.flight).toBe('除夕航行')
    expect(zh.content.command.cameras[1]).toBe('财神追焦')
    expect(zh.content.command.cameras[2]).toBe('中天视角')
    expect(zh.content.hud.gifts).toBe('已派送元宝')
    expect(zh.content.hud.ingotReserve).toBe('金元宝储备')
    expect(en.content.stage.flight).toBe("New Year's Eve Flight")
    expect(en.content.command.cameras[1]).toBe('God of Wealth Chase')
    expect(en.content.command.cameras[2]).toBe('Zenith View')
    expect(en.content.hud.gifts).toBe('Ingots Delivered')
    expect(en.content.hud.ingotReserve).toBe('Gold Ingot Reserve')
  })

  it('translates radar directions in Chinese', () => {
    const zh = getMessages('zh')
    expect(zh.content.hud.north).toBe('北')
    expect(zh.content.hud.east).toBe('东')
    expect(zh.content.hud.south).toBe('南')
    expect(zh.content.hud.west).toBe('西')
  })

  it('uses confirmed default gift and note copy', () => {
    expect(getMessages('zh').plannerContent.initial.gift).toBe('老婆的冰激凌和念念的玩偶')
    expect(getMessages('zh').plannerContent.initial.note).toBe('今夜月色真美')
    expect(getMessages('en').plannerContent.initial.gift).toBe('老婆的冰激凌和念念的玩偶')
    expect(getMessages('en').plannerContent.initial.note).toBe('今夜月色真美')
    expect(getMessages('zh').plannerContent.initial.recipient).toBe('欧阳')
    expect(getMessages('en').plannerContent.initial.recipient).toBe('Ouyang')
  })

  it('localizes Toronto and keeps Reykjavik greeting', () => {
    expect(getMessages('zh').cityContent.YYZ[0]).toBe('多伦多')
    expect(getMessages('en').cityContent.YYZ[0]).toBe('Toronto')
    expect(getMessages('zh').cityContent.REK[2]).toBe('Gleðilegt nýtt ár!')
  })

  it('uses Chinese city fortune greetings and local New Year greetings', () => {
    expect(getMessages('zh').cityContent.SHA[2]).toBe('恭喜发财')
    expect(getMessages('zh').cityContent.PEK[2]).toBe('恭喜发财')
    expect(getMessages('en').cityContent.SHA[2]).toBe('Gong Xi Fa Cai')
    expect(getMessages('en').cityContent.PEK[2]).toBe('Gong Xi Fa Cai')
    expect(getMessages('en').cityContent.PAR[2]).toBe('Bonne année !')
    expect(getMessages('zh').cityContent.PAR[2]).toBe('Bonne année !')
  })

  it('localizes custom city placeholders', () => {
    expect(getMessages('zh').plannerContent.custom.greeting).toBe('恭喜发财')
    expect(getMessages('en').plannerContent.custom.greeting).toBe('Happy New Year')
  })

  it('uses Chinese certificate ritual words and filenames', () => {
    const zh = getMessages('zh').exportContent
    const en = getMessages('en').exportContent
    expect(zh.artwork.command).toBe('财神除夕指挥中心')
    expect(zh.artwork.subheading).toBe('除夕官方证书')
    expect(zh.artwork.signature).toBe('财神')
    expect(zh.artwork.stamp).toBe('已放行')
    expect(zh.artwork.seal).toBe('除夕')
    expect(zh.film).toBe('财神巡航')
    expect(zh.certificateFile).toBe('除夕官方证书')
    expect(zh.filmFile).toBe('财神巡航')
    expect(en.artwork.signature).toBe('God of Wealth')
    expect(en.artwork.seal).toBe("NEW YEAR'S EVE")
    expect(en.film).toBe('God of Wealth Cruise')
    expect(en.certificateFile).toBe('New-Years-Eve-Certificate')
    expect(en.filmFile).toBe('God-of-Wealth-Cruise')
    expect(zh.artwork.signature).not.toBe('圣诞老人')
    expect(en.artwork.signature).not.toBe('Santa Claus')
  })
})
