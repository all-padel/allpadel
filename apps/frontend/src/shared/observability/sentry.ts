import * as Sentry from '@sentry/vue';
import type { App } from 'vue';
import type { Router } from 'vue-router';

/** Sans VITE_SENTRY_DSN (dev local, tests), Sentry reste désactivé. */
export function initSentry(app: App, router: Router): void {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn) return;
  Sentry.init({
    app,
    dsn,
    release: `allpadel@${import.meta.env.VITE_APP_VERSION ?? 'dev'}`,
    environment: import.meta.env.MODE,
    integrations: [Sentry.browserTracingIntegration({ router })],
    tracesSampleRate: 0.1,
  });
}
