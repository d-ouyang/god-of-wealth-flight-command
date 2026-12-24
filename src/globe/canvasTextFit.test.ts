import { describe, expect, it } from 'vitest'
import { fitStageLabel, wrapCertificateText } from './canvasTextFit'

const measure = (text: string) => Array.from(text).length * 22

describe('small-screen Canvas label fitting', () => {
  it('keeps the English callsign inside a 390px stage', () => {
    const layout = fitStageLabel('God of Wealth-01', 390, measure, {
      base: 10,
      min: 7,
      padding: 26,
    })
    expect(layout.width).toBeLessThanOrEqual(374)
    expect(layout.fontSize).toBeLessThan(10)
    expect(layout.text).toBe('God of Wealth-01')
  })

  it('ellipsizes long priority labels on a narrow stage', () => {
    const layout = fitStageLabel('上海 · 致 欧阳欧阳欧阳欧阳欧阳欧阳欧阳欧阳欧阳欧阳欧阳', 390, measure, {
      base: 12,
      min: 8,
      padding: 40,
    })
    expect(layout.width).toBeLessThanOrEqual(374)
    expect(layout.text.endsWith('…')).toBe(true)
  })

  it('keeps the desktop label at its base size', () => {
    const layout = fitStageLabel('财神-01', 1440, measure, {
      base: 10,
      min: 7,
      padding: 26,
    })
    expect(layout.fontSize).toBe(10)
    expect(layout.text).toBe('财神-01')
  })
})

describe('certificate text wrapping', () => {
  const measureCjk = (text: string) => Array.from(text).length * 10

  it('wraps long Chinese gifts into at most two lines with ellipsis', () => {
    const lines = wrapCertificateText(
      '老婆的冰激凌和念念的玩偶还有一整箱今晚才拆封的新年礼物和写着今夜月色真美的手写卡片',
      200,
      2,
      measureCjk,
    )
    expect(lines.length).toBe(2)
    expect(lines.every((line) => measureCjk(line) <= 200)).toBe(true)
    expect(lines[lines.length - 1].endsWith('…')).toBe(true)
  })

  it('shrinks a long recipient name to one line without half characters', () => {
    const lines = wrapCertificateText('欧阳欧阳欧阳欧阳欧阳欧阳欧阳', 100, 1, measureCjk)
    expect(lines.length).toBe(1)
    expect(measureCjk(lines[0])).toBeLessThanOrEqual(100)
    expect(lines[0].endsWith('…')).toBe(true)
  })
})
