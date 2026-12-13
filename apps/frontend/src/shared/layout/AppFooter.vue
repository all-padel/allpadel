<script setup lang="ts">
import Divider from 'primevue/divider';
import { RouterLink } from 'vue-router';

const columns = [
  {
    key: 'play',
    links: [
      { key: 'courts', to: '/courts' },
      { key: 'openMatches', to: '/open-matches' },
      { key: 'tournaments', to: '/tournaments' },
    ],
  },
  {
    key: 'follow',
    links: [
      { key: 'news', to: '/news' },
      { key: 'shops', to: '/shops' },
      { key: 'contact', to: '/contact' },
      { key: 'rankings', to: '/rankings' },
      { key: 'tools', to: '/tools' },
      { key: 'community', to: '/community' },
    ],
  },
  {
    key: 'account',
    links: [
      { key: 'login', to: '/login' },
      { key: 'register', to: '/register' },
      { key: 'profile', to: '/profile' },
    ],
  },
];

const year = new Date().getFullYear();
</script>

<template>
  <footer class="footer">
    <div class="footer__content">
      <div class="footer__columns">
        <div class="brand">
          <p class="brand__name">{{ $t('common.appName') }}</p>
          <p class="brand__text">{{ $t('layout.footer.description') }}</p>
        </div>
        <nav
          v-for="column in columns"
          :key="column.key"
          class="column"
          :aria-label="$t(`layout.footer.columns.${column.key}`)"
        >
          <p class="column__title">
            {{ $t(`layout.footer.columns.${column.key}`) }}
          </p>
          <ul>
            <li v-for="link in column.links" :key="link.to">
              <RouterLink :to="link.to" class="column__link">
                {{ $t(`layout.footer.links.${link.key}`) }}
              </RouterLink>
            </li>
          </ul>
        </nav>
      </div>
      <div>
        <Divider />
        <p class="copyright">{{ $t('layout.footer.copyright', { year }) }}</p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  display: flex;
  justify-content: center;
  padding: 64px 0 40px;
  background-color: var(--color-app-background);
}
.footer__content {
  display: flex;
  flex-direction: column;
  gap: 48px;
  width: 100%;
  max-width: var(--layout-max-width);
  padding: 0 24px;
}
.footer__columns {
  display: grid;
  grid-template-columns: 397px repeat(3, 198px);
  gap: 40px;
}
.brand {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.brand__name {
  font-family: var(--font-display);
  font-size: 36px;
  font-weight: 900;
  line-height: 34px;
}
.brand__text {
  max-width: 300px;
  font-size: 15px;
  line-height: 23px;
  color: var(--color-border-dark);
}
.column__title {
  padding-bottom: 14px;
  font-size: 15px;
  font-weight: 600;
}
.column__link {
  display: inline-block;
  padding: 5px 0;
  font-size: 15px;
  line-height: 22px;
  color: var(--color-border-dark);
}
.column__link:hover {
  color: var(--color-black);
  text-decoration: underline;
}
.copyright {
  padding-top: 22px;
  font-size: 14px;
  color: var(--color-gray-light);
}

@media (max-width: 1024px) {
  .footer__columns {
    grid-template-columns: repeat(3, 1fr);
  }
  .brand {
    grid-column: 1 / -1;
  }
}
@media (max-width: 640px) {
  .footer__columns {
    grid-template-columns: 1fr 1fr;
    gap: 32px 24px;
  }
}
</style>
