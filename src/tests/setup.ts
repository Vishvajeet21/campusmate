import '@testing-library/jest-dom/vitest'

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (typeof window !== 'undefined' && !window.ResizeObserver) {
  window.ResizeObserver = ResizeObserverMock
}

if (typeof HTMLElement !== 'undefined') {
  HTMLElement.prototype.getBoundingClientRect = function () {
    return {
      width: 600,
      height: 260,
      top: 0,
      left: 0,
      bottom: 260,
      right: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }
  }
}
