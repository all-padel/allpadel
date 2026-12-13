<script setup lang="ts">
import type { LevelStep } from '../visitor-home.data';

defineProps<{ steps: LevelStep[] }>();
</script>

<template>
  <section class="section">
    <div class="columns">
      <div>
        <h2 class="title">{{ $t('home.visitor.levels.title') }}</h2>
        <p class="text">{{ $t('home.visitor.levels.text') }}</p>
      </div>

      <ul class="scale">
        <li v-for="step in steps" :key="step.level" class="step">
          <span class="step__level">{{ step.level }}</span>
          <span class="step__track">
            <span
              class="step__bar"
              :class="{ 'step__bar--highlighted': step.highlighted }"
              :style="{ width: `${step.widthPercent}%` }"
            >
              {{ $t(`home.visitor.levels.steps.${step.level}`) }}
            </span>
            <span v-if="step.highlighted" class="step__note">{{
              $t('home.visitor.levels.lastTournament')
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
.scale {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.step {
  display: flex;
  align-items: center;
  gap: 20px;
}
.step__level {
  flex: 0 0 96px;
  font-family: var(--font-display);
  font-size: 40px;
  font-weight: 800;
  line-height: 44px;
}
.step__track {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 20px;
  max-width: 583px;
}
.step__bar {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  height: 46px;
  padding: 0 16px;
  border-radius: 6px;
  background-color: var(--color-app-bar);
  font-size: 15px;
  white-space: nowrap;
}
.step__bar--highlighted {
  background-color: var(--color-gold);
  font-weight: 700;
}
.step__note {
  font-size: 15px;
  color: var(--color-gray);
  white-space: nowrap;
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
  .step {
    gap: 12px;
  }
  .step__level {
    flex-basis: 64px;
    font-size: 28px;
  }
  .step__bar {
    min-width: fit-content;
    font-size: 14px;
  }
  .step__note {
    display: none;
  }
}
</style>
