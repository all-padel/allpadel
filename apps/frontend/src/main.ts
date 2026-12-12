import './styles.css';
import { createApp } from 'vue';
import App from './app/App.vue';
import router from './router';
import { initSentry } from './shared/observability/sentry';

const app = createApp(App);
initSentry(app, router);
app.use(router);
app.mount('#root');
