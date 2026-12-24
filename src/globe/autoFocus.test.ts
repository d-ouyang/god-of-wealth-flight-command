import { describe, expect, it } from 'vitest'
import { autoFocusZoom, createAutoFocusState, stepAutoFocus } from './autoFocus'

const base = {
  inside: false,
  stillInside: false,
  arrivedChina: false,
  mode: 0,
  hasFocus: false,
  zoom: 1,
  manual: false,
}

function boot(state = createAutoFocusState(), input = base) {
  return stepAutoFocus(state, input)
}

describe('autoFocus state machine', () => {
  it('initializes without entering even when the flight starts inside China', () => {
    const first = boot(createAutoFocusState(), { ...base, inside: true, stillInside: true })
    expect(first.action).toBe('none')
    expect(first.state.active).toBe(false)
    expect(first.state.initialized).toBe(true)
    expect(first.state.wasInside).toBe(true)
  })

  it('enters chase mode and remembers the previous mode and zoom when crossing into China', () => {
    const ready = boot().state
    const entered = stepAutoFocus(ready, {
      ...base,
      inside: true,
      stillInside: true,
      zoom: 1.25,
    })
    expect(entered.action).toBe('enter')
    expect(entered.state.active).toBe(true)
    expect(entered.state.prevMode).toBe(0)
    expect(entered.state.prevZoom).toBe(1.25)
    expect(autoFocusZoom).toBe(1.9)
  })

  it('enters on the first Chinese arrival when the flight started inside China', () => {
    const inside = boot(createAutoFocusState(), { ...base, inside: true, stillInside: true }).state
    const entered = stepAutoFocus(inside, {
      ...base,
      inside: true,
      stillInside: true,
      arrivedChina: true,
    })
    expect(entered.action).toBe('enter')
    expect(entered.state.active).toBe(true)
  })

  it('ignores entries when the camera is not on the global orbit or has a focus', () => {
    const ready = boot().state
    for (const input of [
      { ...base, inside: true, stillInside: true, mode: 2 },
      { ...base, inside: true, stillInside: true, mode: 3 },
      { ...base, inside: true, stillInside: true, hasFocus: true },
    ]) {
      const result = stepAutoFocus(ready, input)
      expect(result.action).toBe('none')
      expect(result.state.active).toBe(false)
    }
  })

  it('exits only after crossing the 1.5 degree hysteresis boundary and re-arms', () => {
    const inside = boot(createAutoFocusState(), { ...base, inside: true, stillInside: true }).state
    const active = stepAutoFocus(inside, {
      ...base,
      inside: true,
      stillInside: true,
      arrivedChina: true,
    }).state
    const grazing = stepAutoFocus(active, { ...base, inside: false, stillInside: true })
    expect(grazing.action).toBe('none')
    expect(grazing.state.active).toBe(true)

    const exited = stepAutoFocus(grazing.state, { ...base, inside: false, stillInside: false })
    expect(exited.action).toBe('exit')
    expect(exited.state.active).toBe(false)
    expect(exited.state.armed).toBe(true)

    const again = stepAutoFocus(exited.state, { ...base, inside: true, stillInside: true })
    expect(again.action).toBe('enter')
    expect(again.state.active).toBe(true)
  })

  it('cancels an active auto focus when the user takes over and stays disarmed until leaving China', () => {
    const inside = boot(createAutoFocusState(), { ...base, inside: true, stillInside: true }).state
    const active = stepAutoFocus(inside, {
      ...base,
      inside: true,
      stillInside: true,
      arrivedChina: true,
    }).state
    const cancelled = stepAutoFocus(active, {
      ...base,
      inside: true,
      stillInside: true,
      manual: true,
    })
    expect(cancelled.action).toBe('cancel')
    expect(cancelled.state.active).toBe(false)
    expect(cancelled.state.armed).toBe(false)

    const stillInside = stepAutoFocus(cancelled.state, {
      ...base,
      inside: true,
      stillInside: true,
      arrivedChina: true,
    })
    expect(stillInside.action).toBe('none')
    expect(stillInside.state.active).toBe(false)

    const outside = stepAutoFocus(stillInside.state, { ...base })
    expect(outside.state.armed).toBe(true)
    const reentered = stepAutoFocus(outside.state, { ...base, inside: true, stillInside: true })
    expect(reentered.action).toBe('enter')
  })

  it('disarms manual camera changes inside China without touching a global change outside', () => {
    const inside = boot(createAutoFocusState(), { ...base, inside: true, stillInside: true }).state
    const manual = stepAutoFocus(inside, {
      ...base,
      inside: true,
      stillInside: true,
      manual: true,
    })
    expect(manual.action).toBe('none')
    expect(manual.state.armed).toBe(false)

    const outsideReady = boot(createAutoFocusState(), { ...base }).state
    const manualOutside = stepAutoFocus(outsideReady, { ...base, manual: true })
    expect(manualOutside.state.armed).toBe(true)
    const entered = stepAutoFocus(manualOutside.state, { ...base, inside: true, stillInside: true })
    expect(entered.action).toBe('enter')
  })

  it('enters only once per visit', () => {
    const inside = boot(createAutoFocusState(), { ...base, inside: true, stillInside: true }).state
    const active = stepAutoFocus(inside, {
      ...base,
      inside: true,
      stillInside: true,
      arrivedChina: true,
    }).state
    const second = stepAutoFocus(active, {
      ...base,
      inside: true,
      stillInside: true,
      arrivedChina: true,
      mode: 0,
    })
    expect(second.action).toBe('none')
    expect(second.state.active).toBe(true)
  })
})
