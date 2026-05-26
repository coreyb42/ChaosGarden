import '@testing-library/jest-dom';

// Extend the global window object with any additional properties needed for testing
declare global {
  interface Window {
    WebGLRenderingContext: typeof WebGLRenderingContext;
  }
}

// Mock ResizeObserver
class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

window.ResizeObserver = ResizeObserver;

// Mock requestAnimationFrame
let animationFrameId = 0;
window.requestAnimationFrame = (callback: FrameRequestCallback) => {
  return ++animationFrameId;
};

window.cancelAnimationFrame = (id: number) => {
  // No-op
};

// Mock WebGL context
const mockWebGLContext = {
  getParameter: jest.fn(),
  getUniformLocation: jest.fn(),
  getUniform: jest.fn(),
  createProgram: jest.fn(),
  createShader: jest.fn(),
  shaderSource: jest.fn(),
  compileShader: jest.fn(),
  attachShader: jest.fn(),
  linkProgram: jest.fn(),
  useProgram: jest.fn(),
  getAttribLocation: jest.fn(),
  enableVertexAttribArray: jest.fn(),
  vertexAttribPointer: jest.fn(),
  drawArrays: jest.fn(),
  clear: jest.fn(),
  viewport: jest.fn(),
  createBuffer: jest.fn(),
  bindBuffer: jest.fn(),
  bufferData: jest.fn(),
  createTexture: jest.fn(),
  bindTexture: jest.fn(),
  texImage2D: jest.fn(),
  texParameteri: jest.fn(),
  activeTexture: jest.fn(),
  uniform1i: jest.fn(),
  uniform1f: jest.fn(),
  uniform2f: jest.fn(),
  uniform3f: jest.fn(),
  uniform4f: jest.fn(),
  uniformMatrix4fv: jest.fn(),
  getError: jest.fn(),
  getProgramParameter: jest.fn(),
  getShaderParameter: jest.fn(),
  getShaderInfoLog: jest.fn(),
  getProgramInfoLog: jest.fn(),
  deleteShader: jest.fn(),
  deleteProgram: jest.fn(),
  deleteBuffer: jest.fn(),
  deleteTexture: jest.fn(),
  isContextLost: jest.fn(),
  finish: jest.fn(),
  flush: jest.fn(),
  getContextAttributes: jest.fn(),
  getSupportedExtensions: jest.fn(),
  getExtension: jest.fn(),
  getShaderSource: jest.fn(),
  getVertexAttrib: jest.fn(),
  getVertexAttribOffset: jest.fn(),
  hint: jest.fn(),
  isBuffer: jest.fn(),
  isEnabled: jest.fn(),
  isFramebuffer: jest.fn(),
  isProgram: jest.fn(),
  isRenderbuffer: jest.fn(),
  isShader: jest.fn(),
  isTexture: jest.fn(),
  lineWidth: jest.fn(),
  pixelStorei: jest.fn(),
  polygonOffset: jest.fn(),
  readPixels: jest.fn(),
  renderbufferStorage: jest.fn(),
  sampleCoverage: jest.fn(),
  scissor: jest.fn(),
  stencilFunc: jest.fn(),
  stencilFuncSeparate: jest.fn(),
  stencilMask: jest.fn(),
  stencilMaskSeparate: jest.fn(),
  stencilOp: jest.fn(),
  stencilOpSeparate: jest.fn(),
  texParameterf: jest.fn(),
  uniform1fv: jest.fn(),
  uniform1iv: jest.fn(),
  uniform2fv: jest.fn(),
  uniform2i: jest.fn(),
  uniform2iv: jest.fn(),
  uniform3fv: jest.fn(),
  uniform3i: jest.fn(),
  uniform3iv: jest.fn(),
  uniform4fv: jest.fn(),
  uniform4i: jest.fn(),
  uniform4iv: jest.fn(),
  uniformMatrix2fv: jest.fn(),
  uniformMatrix3fv: jest.fn(),
  validateProgram: jest.fn(),
  vertexAttrib1f: jest.fn(),
  vertexAttrib1fv: jest.fn(),
  vertexAttrib2f: jest.fn(),
  vertexAttrib2fv: jest.fn(),
  vertexAttrib3f: jest.fn(),
  vertexAttrib3fv: jest.fn(),
  vertexAttrib4f: jest.fn(),
  vertexAttrib4fv: jest.fn(),
};

// Mock HTMLCanvasElement
class MockHTMLCanvasElement {
  getContext(contextId: string) {
    if (contextId === 'webgl' || contextId === 'experimental-webgl') {
      return mockWebGLContext;
    }
    return null;
  }
}

// Add mocks to global scope
global.HTMLCanvasElement = MockHTMLCanvasElement as any;
global.WebGLRenderingContext = mockWebGLContext as any;

// Add any additional setup needed for E2E tests
beforeAll(async () => {
  // Set up any global test configuration
});

afterAll(async () => {
  // Clean up any global test configuration
}); 