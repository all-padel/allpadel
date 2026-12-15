import { createI18n } from 'vue-i18n';
import fr, { type MessageSchema } from './locales/fr';

/** Instance unique de vue-i18n, branchée une seule fois dans main.ts. */
export const i18n = createI18n<[MessageSchema], 'fr', false>({
  legacy: false,
  locale: 'fr',
  fallbackLocale: 'fr',
  messages: { fr },
});

export default i18n;
