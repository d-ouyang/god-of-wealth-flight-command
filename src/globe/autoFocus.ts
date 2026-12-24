export const autoFocusZoom = 1.9

export type AutoFocusState = {
  active: boolean
  armed: boolean
  initialized: boolean
  wasInside: boolean
  prevMode: number
  prevZoom: number
}

export const createAutoFocusState = (): AutoFocusState => ({
  active: false,
  armed: true,
  initialized: false,
  wasInside: false,
  prevMode: 0,
  prevZoom: 1,
})

export type AutoFocusInput = {
  /** Position inside the China bounds (margin 0). */
  inside: boolean
  /** Position inside the China bounds expanded by the 1.5 degree exit hysteresis. */
  stillInside: boolean
  arrivedChina: boolean
  mode: number
  hasFocus: boolean
  zoom: number
  manual: boolean
}

export type AutoFocusAction = 'none' | 'enter' | 'exit' | 'cancel'

export type AutoFocusTransition = {
  state: AutoFocusState
  action: AutoFocusAction
}

/**
 * Decides whether the engine should take over the camera when the flight is
 * over the China region. The first tick only records where the flight starts so
 * the opening view stays on the global orbit.
 */
export function stepAutoFocus(
  state: AutoFocusState,
  input: AutoFocusInput,
): AutoFocusTransition {
  const next: AutoFocusState = { ...state }
  let action: AutoFocusAction = 'none'

  if (!next.initialized) {
    next.initialized = true
    next.wasInside = input.inside
    return { state: next, action }
  }

  if (input.manual) {
    if (next.active) {
      next.active = false
      next.armed = false
      action = 'cancel'
    } else if (input.inside) {
      next.armed = false
    }
  }

  if (next.active) {
    if (!input.stillInside) {
      next.active = false
      next.armed = true
      action = 'exit'
    }
  } else {
    if (!input.stillInside) next.armed = true
    const crossed = input.inside && !next.wasInside
    if (
      next.armed &&
      !input.manual &&
      input.mode === 0 &&
      !input.hasFocus &&
      (crossed || input.arrivedChina)
    ) {
      next.active = true
      next.armed = false
      next.prevMode = input.mode
      next.prevZoom = input.zoom
      action = 'enter'
    }
  }

  next.wasInside = input.inside
  return { state: next, action }
}
