/**
 * Vitest Test Setup
 * 
 * This file runs before all tests to set up the testing environment.
 */

// Mock browser APIs that may not be available in test environment
global.localStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  clear: () => {}
};

global.sessionStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  clear: () => {}
};

// Mock WebGL context for Three.js tests
HTMLCanvasElement.prototype.getContext = function(contextType) {
  if (contextType === 'webgl' || contextType === 'webgl2') {
    // Create a more complete WebGL mock for Three.js
    const gl = {
      canvas: this,
      drawingBufferWidth: 800,
      drawingBufferHeight: 600,
      
      // Constants
      VERTEX_SHADER: 35633,
      FRAGMENT_SHADER: 35632,
      ARRAY_BUFFER: 34962,
      ELEMENT_ARRAY_BUFFER: 34963,
      STATIC_DRAW: 35044,
      FLOAT: 5126,
      DEPTH_TEST: 2929,
      BLEND: 3042,
      CULL_FACE: 2884,
      TEXTURE_2D: 3553,
      RGBA: 6408,
      UNSIGNED_BYTE: 5121,
      COLOR_BUFFER_BIT: 16384,
      DEPTH_BUFFER_BIT: 256,
      TRIANGLES: 4,
      
      // Extension support
      getExtension: (name) => {
        // Return mock extensions
        if (name === 'WEBGL_lose_context') {
          return {
            loseContext: () => {},
            restoreContext: () => {}
          };
        }
        return {};
      },
      
      // Parameter queries - return appropriate values
      getParameter: (param) => {
        const params = {
          37445: 'WebGL 1.0', // VERSION
          37446: 'WebGL GLSL ES 1.0', // SHADING_LANGUAGE_VERSION
          7936: 'Mock Vendor', // VENDOR
          7937: 'Mock Renderer', // RENDERER
          7938: '', // EXTENSIONS - return empty string instead of null
          34921: 16, // MAX_VERTEX_ATTRIBS
          34930: 16, // MAX_VARYING_VECTORS
          35660: 16, // MAX_VERTEX_UNIFORM_VECTORS
          35661: 16, // MAX_FRAGMENT_UNIFORM_VECTORS
          34076: 8, // MAX_TEXTURE_IMAGE_UNITS
          3379: [4096, 4096], // MAX_VIEWPORT_DIMS
          3386: 16, // MAX_COMBINED_TEXTURE_IMAGE_UNITS
          36347: 16, // MAX_VERTEX_TEXTURE_IMAGE_UNITS
          36348: 16, // MAX_TEXTURE_SIZE
          34024: 16, // MAX_CUBE_MAP_TEXTURE_SIZE
          34930: 16, // MAX_VARYING_VECTORS
          36349: 16, // MAX_RENDERBUFFER_SIZE
        };
        // Always return a value, never null - default to empty string for unknown params
        return params[param] !== undefined ? params[param] : '';
      },
      
      getSupportedExtensions: () => [],
      
      // Context attributes
      getContextAttributes: () => ({
        alpha: false,
        depth: true,
        stencil: true,
        antialias: true,
        premultipliedAlpha: true,
        preserveDrawingBuffer: false,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false
      }),
      
      // Shader operations
      createShader: () => ({}),
      shaderSource: () => {},
      compileShader: () => {},
      getShaderParameter: () => true,
      getShaderInfoLog: () => '',
      deleteShader: () => {},
      
      // Program operations
      createProgram: () => ({}),
      attachShader: () => {},
      linkProgram: () => {},
      getProgramParameter: () => true,
      getProgramInfoLog: () => '',
      useProgram: () => {},
      deleteProgram: () => {},
      
      // Attribute operations
      getAttribLocation: () => 0,
      enableVertexAttribArray: () => {},
      disableVertexAttribArray: () => {},
      vertexAttribPointer: () => {},
      
      // Uniform operations
      getUniformLocation: () => ({}),
      uniform1f: () => {},
      uniform1i: () => {},
      uniform2f: () => {},
      uniform3f: () => {},
      uniform4f: () => {},
      uniformMatrix3fv: () => {},
      uniformMatrix4fv: () => {},
      
      // Buffer operations
      createBuffer: () => ({}),
      bindBuffer: () => {},
      bufferData: () => {},
      deleteBuffer: () => {},
      
      // Texture operations
      createTexture: () => ({}),
      bindTexture: () => {},
      texImage2D: () => {},
      texParameteri: () => {},
      generateMipmap: () => {},
      deleteTexture: () => {},
      activeTexture: () => {},
      
      // Framebuffer operations
      createFramebuffer: () => ({}),
      bindFramebuffer: () => {},
      framebufferTexture2D: () => {},
      checkFramebufferStatus: () => 36053, // FRAMEBUFFER_COMPLETE
      deleteFramebuffer: () => {},
      
      // Renderbuffer operations
      createRenderbuffer: () => ({}),
      bindRenderbuffer: () => {},
      renderbufferStorage: () => {},
      framebufferRenderbuffer: () => {},
      deleteRenderbuffer: () => {},
      
      // State operations
      clear: () => {},
      clearColor: () => {},
      clearDepth: () => {},
      clearStencil: () => {},
      enable: () => {},
      disable: () => {},
      viewport: () => {},
      scissor: () => {},
      depthFunc: () => {},
      depthMask: () => {},
      depthRange: () => {},
      blendFunc: () => {},
      blendFuncSeparate: () => {},
      blendEquation: () => {},
      blendEquationSeparate: () => {},
      cullFace: () => {},
      frontFace: () => {},
      lineWidth: () => {},
      polygonOffset: () => {},
      stencilFunc: () => {},
      stencilFuncSeparate: () => {},
      stencilMask: () => {},
      stencilMaskSeparate: () => {},
      stencilOp: () => {},
      stencilOpSeparate: () => {},
      colorMask: () => {},
      sampleCoverage: () => {},
      
      // Drawing operations
      drawArrays: () => {},
      drawElements: () => {},
      
      // Read operations
      readPixels: () => {},
      
      // Error handling
      getError: () => 0, // NO_ERROR
      
      // Misc
      flush: () => {},
      finish: () => {},
      pixelStorei: () => {},
      isContextLost: () => false
    };
    
    return gl;
  }
  return null;
};

// Mock Audio API for Howler.js tests
global.AudioContext = class AudioContext {
  constructor() {
    this.destination = {};
    this.currentTime = 0;
  }
  
  createGain() {
    return {
      gain: { value: 1 },
      connect: () => {}
    };
  }
  
  createPanner() {
    return {
      connect: () => {},
      setPosition: () => {},
      setOrientation: () => {}
    };
  }
  
  createBufferSource() {
    return {
      buffer: null,
      connect: () => {},
      start: () => {},
      stop: () => {}
    };
  }
  
  decodeAudioData() {
    return Promise.resolve({});
  }
};

// Mock Pointer Lock API
document.exitPointerLock = () => {};
HTMLElement.prototype.requestPointerLock = function() {
  return Promise.resolve();
};

console.log('Test environment setup complete');
