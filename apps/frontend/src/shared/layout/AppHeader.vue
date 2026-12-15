<script setup lang="ts">
import { RouterLink } from 'vue-router';
import logoUrl from '../assets/logo-all-padel.svg';
import searchUrl from '../assets/search.svg';
import Button from 'primevue/button';

const tabs = [
  { key: 'home', to: '/' },
  { key: 'courts', to: '/courts' },
  { key: 'tournaments', to: '/tournaments' },
  { key: 'rankings', to: '/rankings' },
  { key: 'tools', to: '/tools' },
  { key: 'news', to: '/news' },
];
</script>

<template>
  <header class="header">
    <RouterLink to="/" class="logo" :aria-label="$t('layout.header.homeAria')">
      <span class="logo__badge">
        <img :src="logoUrl" alt="" width="30" height="36" />
      </span>
      <span class="logo__text">
        {{ $t('layout.header.logoLine1') }}<br />{{
          $t('layout.header.logoLine2')
        }}
      </span>
    </RouterLink>

    <nav class="tabs" :aria-label="$t('layout.header.navAria')">
      <RouterLink
        v-for="tab in tabs"
        :key="tab.to"
        :to="tab.to"
        class="tab"
        exact-active-class="tab--active"
      >
        {{ $t(`layout.header.tabs.${tab.key}`) }}
      </RouterLink>
    </nav>

    <div class="actions">
      <Button
        class="search"
        variant="text"
        severity="secondary"
        rounded
        :aria-label="$t('layout.header.search')"
      >
        <template #icon
          ><img :src="searchUrl" alt="" width="22" height="22"
        /></template>
      </Button>
      <RouterLink to="/login" class="login">{{
        $t('common.login')
      }}</RouterLink>
      <Button
        as="router-link"
        to="/register"
        size="small"
        :label="$t('common.register')"
      />
    </div>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  gap: 32px;
  height: 76px;
  padding: 0 48px;
  background-color: var(--color-app-background);
}
.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}
.logo__badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
}
.logo__text {
  font-size: 15px;
  font-weight: 700;
  line-height: 16px;
}
.tabs {
  display: flex;
  gap: 28px;
  flex: 1;
}
.tab {
  padding: 8px 0;
  font-size: 15px;
  font-weight: 500;
  color: var(--color-border-dark);
  border-bottom: 2px solid transparent;
  white-space: nowrap;
}
.tab:hover {
  color: var(--color-black);
}
.tab--active {
  color: var(--color-black);
  border-bottom-color: var(--color-gold-light);
}
.actions {
  display: flex;
  align-items: center;
  gap: 32px;
  flex-shrink: 0;
}
.login {
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
}
.login:hover {
  text-decoration: underline;
}

@media (max-width: 1024px) {
  .header {
    flex-wrap: wrap;
    height: auto;
    padding: 12px 24px 0;
    gap: 16px 24px;
  }
  .tabs {
    order: 3;
    flex-basis: 100%;
    overflow-x: auto;
    gap: 24px;
  }
  .actions {
    margin-left: auto;
    gap: 20px;
  }
}
@media (max-width: 640px) {
  .header {
    padding: 12px 16px 0;
  }
  .login {
    display: none;
  }
}
</style>
