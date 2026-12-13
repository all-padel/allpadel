import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { appPlugins } from '../test/plugins';
import router from '../router';
import App from './App.vue';

describe('App', () => {
  it('affiche l’accueil visiteur', async () => {
    await router.push('/');
    const wrapper = mount(App, { global: { plugins: [...appPlugins] } });
    await router.isReady();
    expect(wrapper.text()).toContain('Un terrain libre ce soir, 18h30.');
    expect(wrapper.find('a[href="/login"]').exists()).toBe(true);
    expect(wrapper.find('a[href="/register"]').exists()).toBe(true);
  });
});
