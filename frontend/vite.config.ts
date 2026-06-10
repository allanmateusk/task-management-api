import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          mui: ['@emotion/react', '@emotion/styled', '@mui/material'],
          redux: ['@reduxjs/toolkit', 'react-redux'],
        },
      },
    },
  },
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
  },
});
