import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

/**
 * Thème PrimeVue de All Padel : on part du preset Aura et on remplace ses valeurs
 * par les variables de shared/styles/theme.css. Aucune couleur en dur ici non plus.
 * Doc des tokens : https://primevue.org/theming/styled/
 */
export const AllPadelPreset = definePreset(Aura, {
  semantic: {
    focusRing: {
      width: '2px',
      style: 'solid',
      color: 'var(--color-gold-light)',
      offset: '3px',
    },
    colorScheme: {
      light: {
        primary: {
          color: 'var(--color-gold)',
          hoverColor: 'var(--color-gold-light)',
          activeColor: 'var(--color-gold-light)',
          contrastColor: 'var(--color-black)',
        },
      },
    },
  },
  components: {
    button: {
      root: {
        borderRadius: '999px',
        paddingX: '28px',
        paddingY: '15px',
        sm: { fontSize: '15px', paddingX: '22px', paddingY: '11px' },
        label: { fontWeight: '600' },
      },
      colorScheme: {
        light: {
          root: {
            // severity="contrast" : bouton noir des blocs club et juge-arbitre
            contrast: {
              background: 'var(--color-black)',
              hoverBackground: 'var(--color-border-dark)',
              activeBackground: 'var(--color-border-dark)',
              borderColor: 'var(--color-black)',
              hoverBorderColor: 'var(--color-border-dark)',
              activeBorderColor: 'var(--color-border-dark)',
              color: 'var(--color-beige)',
              hoverColor: 'var(--color-beige)',
              activeColor: 'var(--color-beige)',
            },
          },
          text: {
            secondary: {
              hoverBackground: 'var(--color-app-inset)',
              activeBackground: 'var(--color-app-bar)',
              color: 'var(--color-black)',
            },
          },
        },
      },
    },
    tag: {
      root: {
        fontSize: '22px',
        fontWeight: '800',
        padding: '5px 0 4px',
        borderRadius: '5px',
      },
      colorScheme: {
        light: {
          secondary: {
            background: 'transparent',
            color: 'var(--color-black)',
          },
        },
      },
    },
    divider: {
      root: { borderColor: 'var(--color-black)' },
      horizontal: { margin: '0' },
    },
  },
});
