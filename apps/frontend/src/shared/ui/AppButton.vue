<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';
import { RouterLink } from 'vue-router';

withDefaults(
  defineProps<{
    to: RouteLocationRaw;
    variant?: 'gold' | 'dark';
    size?: 'md' | 'sm';
  }>(),
  { variant: 'gold', size: 'md' },
);
</script>

<template>
  <RouterLink
    :to="to"
    class="app-button"
    :class="[`app-button--${variant}`, `app-button--${size}`]"
  >
    <slot />
  </RouterLink>
</template>

<style scoped>
.app-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  font-weight: 600;
  white-space: nowrap;
  transition:
    background-color 0.15s ease,
    transform 0.15s ease;
}
.app-button:hover {
  transform: translateY(-1px);
}
.app-button:focus-visible {
  outline: 2px solid var(--color-gold-light);
  outline-offset: 3px;
}
.app-button--md {
  padding: 15px 28px;
  font-size: 16px;
  line-height: 20px;
}
.app-button--sm {
  padding: 11px 22px;
  font-size: 15px;
  font-weight: 700;
}
.app-button--gold {
  background-color: var(--color-gold);
  color: var(--color-black);
}
.app-button--gold:hover {
  background-color: var(--color-gold-light);
}
.app-button--dark {
  background-color: var(--color-black);
  color: var(--color-beige);
}
.app-button--dark:hover {
  background-color: var(--color-border-dark);
}
</style>
