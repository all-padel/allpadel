import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import router from '../router';
import App from './App.vue';

describe('App', () => {
  it('affiche la page d’accueil', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const wrapper = mount(App, { global: { plugins: [router] } });
    await router.isReady();
    expect(wrapper.text()).toContain('All Padel');
  });
});
