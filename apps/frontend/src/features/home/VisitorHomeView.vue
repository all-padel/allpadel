<script setup lang="ts">
import AppFooter from '../../shared/layout/AppFooter.vue';
import AppHeader from '../../shared/layout/AppHeader.vue';
import Button from 'primevue/button';
import { RouterLink } from 'vue-router';
import AudienceSection from './components/AudienceSection.vue';
import BookingPreviewCard from './components/BookingPreviewCard.vue';
import TournamentLevelsSection from './components/TournamentLevelsSection.vue';
import UpcomingTournamentsSection from './components/UpcomingTournamentsSection.vue';
import {
  audienceBlocks,
  bookingPreview,
  levelSteps,
  upcomingTournaments,
} from './visitor-home.data';
</script>

<template>
  <AppHeader />
  <main class="home">
    <section class="hero">
      <div class="hero__text">
        <h1 class="headline">{{ $t('home.visitor.hero.title') }}</h1>
        <p class="hero__tagline">{{ $t('home.visitor.hero.tagline') }}</p>
        <div class="hero__actions">
          <Button
            as="router-link"
            to="/login"
            :label="$t('home.visitor.hero.book')"
          />
          <RouterLink to="/courts" class="hero__link">{{
            $t('home.visitor.hero.allClubs')
          }}</RouterLink>
        </div>
      </div>
      <BookingPreviewCard :preview="bookingPreview" />
    </section>

    <UpcomingTournamentsSection :tournaments="upcomingTournaments" />
    <TournamentLevelsSection :steps="levelSteps" />

    <section class="golden-point">
      <h2 class="headline golden-point__title">
        {{ $t('home.visitor.goldenPoint.title') }}
      </h2>
      <p class="golden-point__text">
        {{ $t('home.visitor.goldenPoint.text') }}
      </p>
    </section>

    <AudienceSection :blocks="audienceBlocks" />
  </main>
  <AppFooter />
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 128px;
}
/* Chaque section suit la largeur de contenu de la maquette (1160px avec 24px de marge). */
.home > :deep(section) {
  width: 100%;
  max-width: var(--layout-max-width);
  padding-left: 24px;
  padding-right: 24px;
}
.home > :deep(section + section) {
  margin-top: 112px;
}
.headline {
  font-family: var(--font-display);
  font-size: 96px;
  font-weight: 900;
  line-height: 86px;
}
.hero {
  display: flex;
  align-items: center;
  gap: 64px;
  padding-top: 72px;
  padding-bottom: 88px;
}
.hero__text {
  flex: 0 1 437px;
}
.hero__tagline {
  padding-top: 28px;
  font-size: 17px;
  line-height: 27px;
  color: var(--color-border-dark);
}
.hero__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 28px;
  padding-top: 32px;
}
.hero__link {
  font-size: 16px;
  font-weight: 600;
  text-decoration: underline;
}
.golden-point {
  display: flex;
  align-items: flex-end;
  gap: 64px;
}
.home > .golden-point {
  margin-top: 96px;
  padding-bottom: 96px;
}
.golden-point__title {
  flex: 0 1 611px;
}
.golden-point__text {
  flex: 0 1 420px;
  font-size: 17px;
  line-height: 27px;
  color: var(--color-border-dark);
}

@media (max-width: 1024px) {
  .hero,
  .golden-point {
    flex-direction: column;
    align-items: flex-start;
    gap: 40px;
  }
  .hero__text,
  .golden-point__title,
  .golden-point__text {
    flex-basis: auto;
  }
  .hero__text {
    max-width: 560px;
  }
}
@media (max-width: 640px) {
  .home > :deep(section) {
    padding-left: 16px;
    padding-right: 16px;
  }
  .home > :deep(section + section) {
    margin-top: 72px;
  }
  .headline {
    font-size: 64px;
    line-height: 60px;
  }
  .hero {
    padding-top: 40px;
    padding-bottom: 32px;
  }
}
</style>
