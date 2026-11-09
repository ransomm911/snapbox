import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  server: {
    // Listen on all network interfaces — required for Docker port mapping
    host: '0.0.0.0',
    port: 5173,

    // Required for file-change detection inside Docker on Windows (WSL2)
    // Without this, the Vite watcher won't detect file saves.
    watch: {
      usePolling: true,
      interval: 1000,
    },

    // Proxy /api/* requests to our Express backend
    // Inside Docker, 'backend' is the service name (Docker DNS resolves it)
    proxy: {
      '/api': {
        target: 'http://backend:3001',
        changeOrigin: true,
        rewrite: (path) => path,
      },
    },
  },
});

