import '@testing-library/jest-dom/vitest'

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (!('ResizeObserver' in globalThis)) {
  Object.defineProperty(globalThis, 'ResizeObserver', { value: ResizeObserverStub })
}

if (!document.fonts) {
  Object.defineProperty(document, 'fonts', {
    value: { ready: Promise.resolve() },
  })
}

HTMLCanvasElement.prototype.getContext = (() => {
  const noop = () => undefined
  return {
    fillRect: noop,
    clearRect: noop,
    drawImage: noop,
    beginPath: noop,
    arc: noop,
    fill: noop,
    stroke: noop,
    moveTo: noop,
    lineTo: noop,
    closePath: noop,
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    setTransform: noop,
    fillText: noop,
    measureText: () => ({ width: 0 }),
    createRadialGradient: () => ({ addColorStop: noop }),
    createLinearGradient: () => ({ addColorStop: noop }),
    createConicGradient: () => ({ addColorStop: noop }),
    getImageData: () => ({ data: new Uint8ClampedArray() }),
    putImageData: noop,
    setLineDash: noop,
  }
}) as unknown as typeof HTMLCanvasElement.prototype.getContext
