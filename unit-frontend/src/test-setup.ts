import '@testing-library/jest-dom'

const canvasContextMock = {
  clearRect: () => undefined,
  beginPath: () => undefined,
  arc: () => undefined,
  fill: () => undefined,
  fillStyle: '',
}

Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: function getContext(contextId: string) {
    if (contextId === '2d') return canvasContextMock
    return null
  },
})
