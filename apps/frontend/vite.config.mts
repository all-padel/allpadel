/// <reference types='vitest' />
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { nxReadySignal } from '@nx/vite/plugins/nx-ready-signal.plugin';

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/apps/frontend',
  server: {
    port: 5173,
    host: process.env.HOST ?? 'localhost',
    // En dev, le front appelle /allpadel-api/... et Vite relaie vers le backend NestJS.
    proxy: {
      '/allpadel-api': process.env.API_URL ?? 'http://localhost:3000',
    },
  },
  preview: {
    port: 4173,
    host: 'localhost',
  },
  plugins: [vue(), nxReadySignal()],
  // Options de compilation de vue-i18n (Composition API uniquement, pas de devtools en prod)
  define: {
    __VUE_I18N_FULL_INSTALL__: true,
    __VUE_I18N_LEGACY_API__: false,
    __INTLIFY_PROD_DEVTOOLS__: false,
  },
  build: {
    outDir: './dist',
    emptyOutDir: true,
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
  test: {
    name: 'frontend',
    watch: false,
    passWithNoTests: true,
    globals: true,
    environment: 'jsdom',
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    reporters: ['default'],
    coverage: {
      provider: 'v8' as const,
      reportsDirectory: '../../coverage/apps/frontend',
      // lcov pour Sonar
      reporter: ['text-summary', 'lcov'],
      include: ['src/**/*.{ts,vue}'],
      exclude: [
        'src/**/*.spec.ts',
        'src/main.ts',
        'src/instrument.ts',
        'src/**/*.d.ts',
      ],
    },
  },
}));
