import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  // Framework or tool plugins (e.g., React, Vue, Tailwind)
  plugins: [react()],

  // Path aliases for cleaner imports
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },

  // Development server settings
  server: {
    port: 3000,
    open: true, // Automatically open browser on start
    proxy: {
      '/api': 'http://localhost:8080', // Forward API calls to backend
    },
  },

  // Production build settings
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
