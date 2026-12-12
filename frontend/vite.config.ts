import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // strictPort: the backend's CORS allows this exact origin, so fail loudly
  // rather than silently moving to 5174.
  server: { port: 5180, strictPort: true },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    // `npm run test:coverage` measures all our source, tested or not.
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/test/**', 'src/**/*.d.ts'],
      reporter: ['text', 'html'],
    },
  },
});
