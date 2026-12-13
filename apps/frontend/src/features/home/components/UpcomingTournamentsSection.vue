<script setup lang="ts">
import Tag from 'primevue/tag';
import { RouterLink } from 'vue-router';
import {
  FEW_PLACES_THRESHOLD,
  type UpcomingTournament,
} from '../visitor-home.data';

defineProps<{ tournaments: UpcomingTournament[] }>();
</script>

<template>
  <section class="section">
    <div class="columns">
      <div class="intro">
        <h2 class="title">{{ $t('home.visitor.tournaments.title') }}</h2>
        <p class="text">{{ $t('home.visitor.tournaments.text') }}</p>
        <RouterLink to="/tournaments" class="link">{{
          $t('home.visitor.tournaments.all')
        }}</RouterLink>
      </div>

      <ul class="list">
        <li
          v-for="tournament in tournaments"
          :key="tournament.name"
          class="row"
        >
          <div class="date">
            <span class="date__weekday">{{ tournament.weekday }}</span>
            <span class="date__day">{{ tournament.date }}</span>
          </div>
          <div class="name">
            <p class="name__title">{{ tournament.name }}</p>
            <p class="name__details">{{ tournament.details }}</p>
          </div>
          <Tag class="level" severity="secondary" :value="tournament.level" />
          <span
            class="places"
            :class="{
              'places--few':
                tournament.remainingPlaces > 0 &&
                tournament.remainingPlaces <= FEW_PLACES_THRESHOLD,
            }"
          >
            <template v-if="tournament.remainingPlaces > 0">
              {{
                $t(
                  'home.visitor.tournaments.places',
                  tournament.remainingPlaces,
                )
              }}
            </template>
          </span>
          <span class="action">
            <RouterLink
              v-if="tournament.remainingPlaces > 0"
              to="/login"
              class="action__link"
              >{{ $t('home.visitor.tournaments.register') }}</RouterLink
            >
            <span v-else class="action__waiting">{{
              $t('home.visitor.tournaments.waitingList')
            }}</span>
          </span>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.columns {
  display: grid;
  grid-template-columns: 349px 1fr;
  gap: 64px;
}
.title {
  font-family: var(--font-display);
  font-size: 64px;
  font-weight: 800;
  line-height: 61px;
}
.text {
  padding-top: 20px;
  font-size: 17px;
  line-height: 27px;
  color: var(--color-gray);
}
.link {
  display: inline-block;
  margin-top: 20px;
  font-size: 17px;
  font-weight: 600;
  text-decoration: underline;
}
.list {
  border-bottom: 1px solid var(--color-border);
}
.row {
  display: grid;
  grid-template-columns: 96px 1fr 64px 112px 104px;
  align-items: center;
  gap: 16px;
  padding: 22px 0;
  border-top: 1px solid var(--color-border);
}
.date {
  display: flex;
  flex-direction: column;
}
.date__weekday {
  font-size: 14px;
  line-height: 16px;
  color: var(--color-gray);
}
.date__day {
  font-family: var(--font-display);
  font-size: 32px;
  font-weight: 800;
  line-height: 32px;
  white-space: nowrap;
}
.name {
  min-width: 0;
}
.name__title {
  font-size: 19px;
  font-weight: 600;
  line-height: 24px;
}
.name__details {
  font-size: 15px;
  line-height: 22px;
  color: var(--color-gray);
}
/* Badge de niveau : Tag de PrimeVue (taille et couleurs dans le preset). */
.level {
  border: 1.5px solid var(--color-black);
  font-family: var(--font-display);
  line-height: 22px;
}
.places {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  color: var(--color-gray);
}
.places--few {
  font-weight: 600;
  color: var(--color-black);
}
.places--few::before {
  content: '';
  width: 9px;
  height: 9px;
  border-radius: 5px;
  background-color: var(--color-gold);
}
.action {
  text-align: right;
  font-size: 15px;
}
.action__link {
  font-weight: 600;
  text-decoration: underline;
}
.action__waiting {
  font-weight: 500;
  color: var(--color-gray);
}

@media (max-width: 1024px) {
  .columns {
    grid-template-columns: 1fr;
    gap: 32px;
  }
}
@media (max-width: 640px) {
  .title {
    font-size: 48px;
    line-height: 46px;
  }
  .row {
    grid-template-columns: 72px 1fr auto;
    gap: 8px 12px;
  }
  .date__day {
    font-size: 24px;
    line-height: 26px;
  }
  .places {
    grid-column: 2;
  }
  .action {
    grid-column: 3;
  }
}
</style>
