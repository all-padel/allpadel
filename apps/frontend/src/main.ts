import './styles.css';
import PrimeVue from 'primevue/config';
import { createApp } from 'vue';
import App from './app/App.vue';
import router from './router';
import i18n from './shared/i18n';
import { AllPadelPreset } from './shared/ui/primevue-preset';
import { initSentry } from './shared/observability/sentry';

const app = createApp(App);
initSentry(app, router);
app.use(router);
app.use(i18n);
app.use(PrimeVue, {
  // Mode clair uniquement : la maquette n'a pas de thème sombre.
  theme: { preset: AllPadelPreset, options: { darkModeSelector: false } },
});
app.mount('#root');
