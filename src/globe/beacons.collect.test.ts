import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { cityBehavior } from './cityBehavior'
import { drawCollect, drawDrop } from './beacons'
import { routeCities } from '../data/worldCities'
import type { Point } from './math'

type State = { globalAlpha: number; lineWidth: number; strokeStyle: string; fillStyle: string }
type Call = { name: string; args: number[]; state: State }

/** A recording CanvasRenderingContext2D: no WebGL, no real canvas, no real save/restore. */
function fakeContext() {
  const state: State = { globalAlpha: 1, lineWidth: 1, strokeStyle: '#000000', fillStyle: '#000000' }
  const calls: Call[] = []
  const stack: State[] = []
  const record = (name: string, ...args: number[]) => {
    calls.push({ name, args, state: { ...state } })
  }
  const ctx = {
    get globalAlpha() {
      return state.globalAlpha
    },
    set globalAlpha(v: number) {
      state.globalAlpha = v
    },
    get lineWidth() {
      return state.lineWidth
    },
    set lineWidth(v: number) {
      state.lineWidth = v
    },
    get strokeStyle() {
      return state.strokeStyle
    },
    set strokeStyle(v: string) {
      state.strokeStyle = v
    },
    get fillStyle() {
      return state.fillStyle
    },
    set fillStyle(v: string) {
      state.fillStyle = v
    },
    save: () => {
      record('save')
      stack.push({ ...state })
    },
    restore: () => {
      record('restore')
      Object.assign(state, stack.pop() ?? state)
    },
    beginPath: () => record('beginPath'),
    arc: (x: number, y: number, r: number, start: number, end: number) =>
      record('arc', x, y, r, start, end),
    stroke: () => record('stroke'),
    fill: () => record('fill'),
    fillRect: (x: number, y: number, w: number, h: number) => record('fillRect', x, y, w, h),
    translate: (x: number, y: number) => record('translate', x, y),
    lineTo: (x: number, y: number) => record('lineTo', x, y),
    closePath: () => record('closePath'),
  }
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls, state }
}

const point: Point = { x: 120, y: 90, z: 0.4 }
const radii = (calls: Call[]) => calls.filter((c) => c.name === 'arc').map((c) => c.args[2])
const strokes = (calls: Call[]) => calls.filter((c) => c.name === 'stroke')
const warmGoldAndRed = ['#FBBF24', '#F5C451', '#C8922A', '#8C2F39']

describe('drawCollect — inward collection ripple', () => {
  it('shrinks its radius as age grows, opposite to drawDrop', () => {
    const ages = [0.2, 0.6, 1.2, 1.8]
    const collect = ages.map((age) => {
      const f = fakeContext()
      drawCollect(f.ctx, point, age)
      return radii(f.calls)[0]
    })
    const drop = ages.map((age) => {
      const f = fakeContext()
      drawDrop(f.ctx, point, age)
      return radii(f.calls)[0]
    })
    for (let i = 1; i < ages.length; i++) {
      expect(collect[i]).toBeLessThan(collect[i - 1])
      expect(drop[i]).toBeGreaterThan(drop[i - 1])
      expect(collect[i]).toBeLessThan(52)
      expect(drop[i]).toBeGreaterThan(4)
    }
  })

  it('staggers three distinct contracting rings in one frame', () => {
    const f = fakeContext()
    drawCollect(f.ctx, point, 1.2)
    const rings = radii(f.calls)
    expect(rings).toHaveLength(3)
    expect(new Set(rings).size).toBe(3)
    expect(rings[0]).toBeLessThan(rings[1])
    expect(rings[1]).toBeLessThan(rings[2])
    expect(rings[2] - rings[0]).toBeGreaterThan(10)
    for (const c of f.calls.filter((call) => call.name === 'arc')) {
      expect(c.args[0]).toBe(point.x)
      expect(c.args[1]).toBe(point.y)
    }
  })

  it('uses warm gold and dark red, never the delivery palette', () => {
    const f = fakeContext()
    drawCollect(f.ctx, point, 1.2)
    const colors = strokes(f.calls).map((c) => c.state.strokeStyle)
    expect(colors).toHaveLength(3)
    expect(colors.every((c) => warmGoldAndRed.includes(c))).toBe(true)
    expect(new Set(colors).size).toBeGreaterThan(1)
    expect(colors).toContain('#8C2F39')
    expect(f.calls.some((c) => c.name === 'fill' && warmGoldAndRed.includes(c.state.fillStyle))).toBe(true)
  })

  it('moves small ingot / star marks toward the city point', () => {
    const spread = (age: number) => {
      const f = fakeContext()
      drawCollect(f.ctx, point, age)
      const marks = f.calls.filter((c) => c.name === 'lineTo')
      expect(marks.length).toBeGreaterThan(0)
      return Math.max(...marks.map((c) => Math.hypot(c.args[0] - point.x, c.args[1] - point.y)))
    }
    expect(spread(1.8)).toBeLessThan(spread(1.2))
    expect(spread(1.2)).toBeLessThan(spread(0.6))
  })

  it('skips back-facing points and ages outside 0-3 seconds', () => {
    const behind: Point = { ...point, z: -0.001 }
    for (const [p, age] of [
      [behind, 0.6],
      [point, -0.01],
      [point, 3.01],
      [point, -5],
      [point, 12],
    ] as [Point, number][]) {
      const f = fakeContext()
      drawCollect(f.ctx, p, age)
      expect(f.calls).toHaveLength(0)
    }
  })

  it('pairs save/restore and does not leak canvas state', () => {
    const f = fakeContext()
    f.ctx.globalAlpha = 0.42
    f.ctx.lineWidth = 7
    f.ctx.strokeStyle = '#123456'
    f.ctx.fillStyle = '#abcdef'
    drawCollect(f.ctx, point, 1.2)
    expect(f.calls.filter((c) => c.name === 'save')).toHaveLength(1)
    expect(f.calls.filter((c) => c.name === 'restore')).toHaveLength(1)
    expect(f.calls[0].name).toBe('save')
    expect(f.calls[f.calls.length - 1].name).toBe('restore')
    expect(f.state).toEqual({
      globalAlpha: 0.42,
      lineWidth: 7,
      strokeStyle: '#123456',
      fillStyle: '#abcdef',
    })
  })
})

describe('drawDrop — unchanged outward delivery ripple', () => {
  it('still expands its radius and draws the falling ingot marker', () => {
    const f = fakeContext()
    drawDrop(f.ctx, point, 1.2)
    const rings = radii(f.calls)
    expect(rings).toHaveLength(3)
    expect(rings[0]).toBeCloseTo(32.8, 5)
    expect(rings[1]).toBeCloseTo(25.6, 5)
    expect(rings[2]).toBeCloseTo(18.4, 5)
    expect(strokes(f.calls).every((c) => c.state.strokeStyle === '#ffc64c')).toBe(true)
    expect(f.calls.filter((c) => c.name === 'translate')).toHaveLength(6)
    expect(f.calls.filter((c) => c.name === 'fillRect')).toHaveLength(9)
    expect(f.calls.some((c) => c.name === 'fillRect' && c.state.fillStyle === '#ff5353')).toBe(true)
    expect(f.calls.some((c) => c.name === 'fillRect' && c.state.fillStyle === '#ffda5c')).toBe(true)
  })
})

describe('collection branch wiring', () => {
  it('marks non-China cities as collect and China cities as deliver', () => {
    for (const code of ['TYO', 'PAR', 'SEL', 'SIN']) {
      expect(cityBehavior(routeCities.find((city) => city.code === code)!), code).toBe('collect')
    }
    for (const code of ['SHA', 'PEK', 'HRB', 'URC', 'LXA', 'XMN']) {
      expect(cityBehavior(routeCities.find((city) => city.code === code)!), code).toBe('deliver')
    }
    const engine = readFileSync(resolve(process.cwd(), 'src/globe/radarGlobeEngine.ts'), 'utf8')
    expect(engine).toContain("if (this.drop.kind === 'collect') drawCollect(ctx, point, age)")
    expect(engine).toContain('else drawDrop(ctx, point, age)')
    expect(engine).toContain('const t = this.reduced ? 0 : this.clock')
  })
})
