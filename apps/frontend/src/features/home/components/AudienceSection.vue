<script setup lang="ts">
import Button from 'primevue/button';
import type { AudienceBlock } from '../visitor-home.data';

defineProps<{ blocks: AudienceBlock[] }>();
</script>

<template>
  <section class="section">
    <div class="columns">
      <div v-for="block in blocks" :key="block.key" class="block">
        <h2 class="title">
          {{ $t(`home.visitor.audience.${block.key}.title`) }}
        </h2>
        <p class="text">{{ $t(`home.visitor.audience.${block.key}.text`) }}</p>
        <ul class="features">
          <li
            v-for="(feature, index) in $tm(
              `home.visitor.audience.${block.key}.features`,
            )"
            :key="index"
          >
            {{ $rt(feature) }}
          </li>
        </ul>
        <Button
          as="router-link"
          :to="block.to"
          severity="contrast"
          :label="$t(`home.visitor.audience.${block.key}.action`)"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
}
.block {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding-right: 56px;
}
.block + .block {
  padding: 0 0 0 56px;
  border-left: 1px solid var(--color-border);
}
.title {
  font-family: var(--font-display);
  font-size: 56px;
  font-weight: 800;
  line-height: 53px;
}
.text {
  padding-top: 18px;
  font-size: 17px;
  line-height: 27px;
  color: var(--color-gray);
}
.features {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 24px 0 28px;
}
.features li {
  display: flex;
  gap: 14px;
  font-size: 17px;
  font-weight: 500;
  line-height: 27px;
}
.features li::before {
  content: '';
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  margin-top: 10px;
  border-radius: 4px;
  background-color: var(--color-gold);
}

@media (max-width: 1024px) {
  .columns {
    grid-template-columns: 1fr;
    gap: 56px;
  }
  .block,
  .block + .block {
    padding: 0;
    border-left: none;
  }
  .block + .block {
    padding-top: 56px;
    border-top: 1px solid var(--color-border);
  }
}
@media (max-width: 640px) {
  .title {
    font-size: 44px;
    line-height: 44px;
  }
}
</style>
