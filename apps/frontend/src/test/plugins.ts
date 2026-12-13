import PrimeVue from 'primevue/config';
import type { Plugin } from 'vue';
import router from '../router';
import i18n from '../shared/i18n';
import { AllPadelPreset } from '../shared/ui/primevue-preset';

/** Plugins de l'application, à passer dans `global.plugins` des tests de composants. */
export const appPlugins: (Plugin | [Plugin, ...unknown[]])[] = [
  router,
  i18n,
  [PrimeVue, { theme: { preset: AllPadelPreset } }],
];
