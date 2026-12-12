import './styles.css';
import { createApp } from 'vue';
import App from './app/App.vue';
import router from './router';
import i18n from './shared/i18n';
import { initSentry } from './shared/observability/sentry';

const app = createApp(App);
initSentry(app, router);
app.use(router);
app.use(i18n);
app.mount('#root');
