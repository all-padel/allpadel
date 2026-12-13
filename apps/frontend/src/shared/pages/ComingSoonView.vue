<script setup lang="ts">
import AppFooter from '../layout/AppFooter.vue';
import AppHeader from '../layout/AppHeader.vue';
import Button from 'primevue/button';
</script>

<template>
  <AppHeader />
  <main class="coming-soon">
    <h1 class="title">{{ $t('comingSoon.title') }}</h1>
    <p class="text">{{ $t('comingSoon.text') }}</p>
    <Button as="router-link" to="/" :label="$t('common.backToHome')" />
  </main>
  <AppFooter />
</template>

<style scoped>
.coming-soon {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
  max-width: var(--layout-max-width);
  margin: 0 auto;
  padding: 96px 24px 128px;
}
.title {
  font-family: var(--font-display);
  font-size: 64px;
  font-weight: 800;
  line-height: 61px;
}
.text {
  font-size: 17px;
  color: var(--color-gray);
}
</style>
