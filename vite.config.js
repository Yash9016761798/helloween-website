import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  // Base public path
  base: './',
  
  // Build configuration
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
    
    // Rollup options for optimization
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        game: resolve(__dirname, 'Game.html'),
        escapeRoom: resolve(__dirname, 'escape-room.html'),
        login: resolve(__dirname, 'login.html'),
        register: resolve(__dirname, 'register.html'),
        profile: resolve(__dirname, 'profile.html'),
        achievements: resolve(__dirname, 'achievements.html'),
        seance: resolve(__dirname, 'seance.html'),
        audioDramas: resolve(__dirname, 'audio-dramas.html'),
        stories: resolve(__dirname, 'Stories.html')
      },
      output: {
        // Manual chunk splitting for better caching
        manualChunks: {
          'three': ['three'],
          'howler': ['howler'],
          'core': [
            './js/core/auth.js',
            './js/core/storage.js',
            './js/core/achievements.js',
            './js/core/profile.js',
            './js/core/utils.js'
          ]
        }
      }
    },
    
    // Chunk size warning limit
    chunkSizeWarningLimit: 1000
  },
  
  // Development server configuration
  server: {
    port: 3000,
    open: true,
    cors: true,
    proxy: {
      // Proxy API requests to backend during development
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      }
    }
  },
  
  // Preview server configuration
  preview: {
    port: 4173,
    open: true
  },
  
  // Optimization options
  optimizeDeps: {
    include: ['three', 'howler']
  },
  
  // Test configuration for Vitest
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './tests/setup.js',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'tests/',
        'dist/',
        '*.config.js'
      ]
    }
  }
});
