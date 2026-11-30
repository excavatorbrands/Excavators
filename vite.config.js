import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  esbuild: { jsxImportSource: '@iron-crest/i18n' },
  resolve: { alias: { '@iron-crest/i18n': fileURLToPath(new URL('./src/i18n', import.meta.url)) } },
  optimizeDeps: { exclude: ['@iron-crest/i18n/jsx-runtime', '@iron-crest/i18n/jsx-dev-runtime'] },
  server: { host: '0.0.0.0' },
});
