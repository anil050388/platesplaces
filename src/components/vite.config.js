import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // RainViewer cache
      '/rv': {
        target: 'https://tilecache.rainviewer.com',
        changeOrigin: true,
        secure: true,
        rewrite: (p) => p.replace(/^\/rv/, ''),
      },
      // RainViewer API as a second host
      '/rv2': {
        target: 'https://api.rainviewer.com',
        changeOrigin: true,
        secure: true,
        rewrite: (p) => p.replace(/^\/rv2/, ''),
      },
    },
  },
});
