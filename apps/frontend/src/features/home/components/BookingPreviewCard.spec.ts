import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import i18n from '../../../shared/i18n';
import router from '../../../router';
import { bookingPreview } from '../visitor-home.data';
import BookingPreviewCard from './BookingPreviewCard.vue';

function mountCard() {
  return mount(BookingPreviewCard, {
    props: { preview: bookingPreview },
    global: { plugins: [router, i18n] },
  });
}

describe('BookingPreviewCard', () => {
  it('affiche le créneau sélectionné par défaut dans le récapitulatif', () => {
    const wrapper = mountCard();
    expect(wrapper.text()).toContain('Terrain 2, 18h30 à 20h');
    expect(wrapper.text()).toContain('14 € par joueur, 56 € le terrain');
  });

  it('met à jour le récapitulatif quand on choisit un autre créneau libre', async () => {
    const wrapper = mountCard();
    await wrapper
      .find('[aria-label="Terrain 1, 21h30 : 14 € par joueur"]')
      .trigger('click');
    expect(wrapper.text()).toContain('Terrain 1, 21h30 à 23h');
    expect(wrapper.findAll('.slot--selected')).toHaveLength(1);
  });

  it('ne rend pas les créneaux complets cliquables', () => {
    const wrapper = mountCard();
    const free = bookingPreview.courts
      .flatMap((c) => c.slots)
      .filter((s) => s === 'free');
    expect(wrapper.findAll('button.slot')).toHaveLength(free.length);
  });
});
