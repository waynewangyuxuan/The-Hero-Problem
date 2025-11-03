import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
    // Enable minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.log in production
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info', 'console.debug'],
      },
    },
    // Chunk splitting strategy for better caching
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
      },
      output: {
        // Manual chunk splitting for optimal caching
        manualChunks: {
          // Core game logic
          'game-core': [
            './src/core/Game.js',
            './src/core/GameLoop.js',
            './src/core/EventBus.js',
            './src/core/StateMachine.js',
            './src/core/EntityManager.js',
          ],
          // Entities
          'game-entities': [
            './src/entities/Entity.js',
            './src/entities/Hero.js',
            './src/entities/Tower.js',
          ],
          // Rendering system
          'game-rendering': [
            './src/rendering/Renderer.js',
          ],
          // Utilities
          'game-utils': [
            './src/utils/math.js',
          ],
        },
        // Asset naming with hash for cache busting
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          const ext = info[info.length - 1];
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
            return `assets/images/[name]-[hash][extname]`;
          } else if (/woff|woff2|eot|ttf|otf/i.test(ext)) {
            return `assets/fonts/[name]-[hash][extname]`;
          } else if (/mp3|wav|ogg|aac/i.test(ext)) {
            return `assets/audio/[name]-[hash][extname]`;
          }
          return `assets/[name]-[hash][extname]`;
        },
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
      },
    },
    // Performance budgets (warnings)
    chunkSizeWarningLimit: 500, // 500 KB warning for chunks
    // Asset inlining threshold
    assetsInlineLimit: 4096, // 4KB - inline smaller assets as base64
    // Report compressed size
    reportCompressedSize: true,
    // CSS code splitting
    cssCodeSplit: true,
  },
  server: {
    port: 3000,
    open: true,
    host: true,
    // CORS for local development
    cors: true,
    // HMR configuration
    hmr: {
      overlay: true, // Show errors as overlay
    },
  },
  // Development optimizations
  optimizeDeps: {
    exclude: [], // Add packages that should not be pre-bundled
    include: [], // Explicitly include dependencies for pre-bundling
  },
  // Path aliases for clean imports
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@core': path.resolve(__dirname, './src/core'),
      '@entities': path.resolve(__dirname, './src/entities'),
      '@systems': path.resolve(__dirname, './src/systems'),
      '@components': path.resolve(__dirname, './src/components'),
      '@rendering': path.resolve(__dirname, './src/rendering'),
      '@ui': path.resolve(__dirname, './src/ui'),
      '@input': path.resolve(__dirname, './src/input'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@data': path.resolve(__dirname, './src/data'),
      '@audio': path.resolve(__dirname, './src/audio'),
    },
  },
  // Environment variable handling
  envPrefix: 'VITE_', // Only expose variables starting with VITE_
  // Test configuration
  test: {
    globals: true,
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'tests/',
        '*.config.js',
      ],
      // Coverage thresholds (optional - can be adjusted)
      statements: 70,
      branches: 70,
      functions: 70,
      lines: 70,
    },
  },
});
