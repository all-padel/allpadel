<script setup lang="ts">
import SelectButton from 'primevue/selectbutton';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterLink } from 'vue-router';
import Button from 'primevue/button';
import type { BookingPreview } from '../visitor-home.data';

const props = defineProps<{ preview: BookingPreview }>();
const { t } = useI18n();

/** Un terrain de padel se joue à quatre : le prix du terrain = prix par joueur × 4. */
const PLAYERS_PER_COURT = 4;

const selectedDay = ref(
  props.preview.days[props.preview.selectedDayIndex]?.day,
);
const selection = ref({ ...props.preview.defaultSelection });

function isSelected(courtIndex: number, slotIndex: number): boolean {
  return (
    selection.value.courtIndex === courtIndex &&
    selection.value.slotIndex === slotIndex
  );
}

function select(courtIndex: number, slotIndex: number): void {
  selection.value = { courtIndex, slotIndex };
}

/** « 18h30 » + 90 min → « 20h ». */
function addMinutes(time: string, minutes: number): string {
  const [h, m = '0'] = time.split('h');
  const total = Number(h) * 60 + Number(m || 0) + minutes;
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return rest === 0 ? `${hours}h` : `${hours}h${String(rest).padStart(2, '0')}`;
}

const summary = computed(() => {
  const { courtIndex, slotIndex } = selection.value;
  const start = props.preview.times[slotIndex] ?? '';
  const end = addMinutes(start, props.preview.slotDurationMinutes);
  const court = props.preview.courts[courtIndex]?.name ?? '';
  const price = props.preview.pricePerPlayer;
  return {
    title: t('home.visitor.booking.summaryTitle', { court, start, end }),
    price: t('home.visitor.booking.summaryPrice', {
      price,
      total: price * PLAYERS_PER_COURT,
    }),
  };
});
</script>

<template>
  <section class="card" :aria-label="$t('home.visitor.booking.aria')">
    <div class="card__header">
      <div>
        <h2 class="club">{{ preview.clubName }}</h2>
        <p class="club__courts">
          {{ $t('home.visitor.booking.courtsCount', preview.courtsCount) }}
        </p>
      </div>
      <RouterLink to="/courts" class="link">{{
        $t('home.visitor.booking.changeClub')
      }}</RouterLink>
    </div>

    <div class="scroll">
      <SelectButton
        v-model="selectedDay"
        class="days"
        :options="preview.days"
        option-label="weekday"
        option-value="day"
        :allow-empty="false"
        :aria-label="$t('home.visitor.booking.dayAria')"
      >
        <template #option="{ option }">
          <span class="day__weekday">{{ option.weekday }}</span>
          <span class="day__number">{{ option.day }}</span>
        </template>
      </SelectButton>

      <div class="grid">
        <span></span>
        <span v-for="time in preview.times" :key="time" class="time">
          {{ time }}
        </span>
        <template
          v-for="(court, courtIndex) in preview.courts"
          :key="court.name"
        >
          <span class="court">{{ court.name }}</span>
          <template v-for="(status, slotIndex) in court.slots" :key="slotIndex">
            <span
              v-if="status === 'full'"
              class="slot slot--full"
              :aria-label="
                $t('home.visitor.booking.slotFull', {
                  court: court.name,
                  time: preview.times[slotIndex],
                })
              "
            ></span>
            <button
              v-else
              type="button"
              class="slot"
              :class="{ 'slot--selected': isSelected(courtIndex, slotIndex) }"
              :aria-pressed="isSelected(courtIndex, slotIndex)"
              :aria-label="
                $t('home.visitor.booking.slotFree', {
                  court: court.name,
                  time: preview.times[slotIndex],
                  price: preview.pricePerPlayer,
                })
              "
              @click="select(courtIndex, slotIndex)"
            >
              {{
                $t('home.visitor.booking.price', {
                  price: preview.pricePerPlayer,
                })
              }}
            </button>
          </template>
        </template>
      </div>
    </div>

    <ul class="legend">
      <li>
        <span class="swatch swatch--free"></span
        >{{ $t('home.visitor.booking.legendFree') }}
      </li>
      <li>
        <span class="swatch swatch--full"></span
        >{{ $t('home.visitor.booking.legendFull') }}
      </li>
      <li>
        <span class="swatch swatch--selected"></span
        >{{ $t('home.visitor.booking.legendSelected') }}
      </li>
    </ul>

    <div class="summary">
      <div>
        <p class="summary__title">{{ summary.title }}</p>
        <p class="summary__price">{{ summary.price }}</p>
      </div>
      <Button
        as="router-link"
        to="/login"
        :label="$t('home.visitor.booking.bookSlot')"
      />
    </div>
  </section>
</template>

<style scoped>
.card {
  width: 100%;
  max-width: 611px;
  padding: 26px 28px 24px;
  background-color: var(--color-white);
  border: 1px solid var(--color-black);
  border-radius: 16px;
}
.card__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  padding-bottom: 18px;
}
.club {
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 800;
  line-height: 30px;
}
.club__courts {
  font-size: 15px;
  line-height: 20px;
  color: var(--color-gray-light);
}
.link {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-border-dark);
  text-decoration: underline;
  white-space: nowrap;
}
.scroll {
  overflow-x: auto;
}
/* Jours : SelectButton de PrimeVue, restylé en onglets comme la maquette. */
.days {
  display: flex;
  gap: 6px;
  min-width: 480px;
  padding: 0;
  border: none;
  border-radius: 0;
  background: none;
}
.days :deep(.p-togglebutton) {
  flex: 1;
  padding: 0;
  border: none;
  border-bottom: 1px solid var(--color-black);
  border-radius: 0;
  background: none;
  color: var(--color-border-dark);
}
.days :deep(.p-togglebutton-content) {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
  width: 100%;
  padding: 8px 0 10px;
  border-radius: 0;
  background: none;
  box-shadow: none;
}
.days :deep(.p-togglebutton:hover) {
  background-color: var(--color-beige);
}
.days :deep(.p-togglebutton-checked) {
  border-bottom: 3px solid var(--color-gold);
  color: var(--color-black);
}
.days :deep(.p-togglebutton-checked .p-togglebutton-content) {
  padding-bottom: 8px;
}
.day__weekday {
  font-size: 13px;
  line-height: 15px;
  color: var(--color-gray-light);
}
.days :deep(.p-togglebutton-checked) .day__weekday {
  color: var(--color-black);
}
.day__number {
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 800;
  line-height: 28px;
}
.grid {
  display: grid;
  grid-template-columns: 78px repeat(5, 1fr);
  gap: 8px;
  min-width: 480px;
  padding-top: 22px;
  align-items: center;
}
.time {
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  color: var(--color-gray-light);
}
.court {
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 800;
  line-height: 24px;
  color: var(--color-border-dark);
  white-space: nowrap;
}
.slot {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 58px;
  border: 1px solid var(--color-black);
  border-radius: 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--color-border-dark);
}
button.slot:hover {
  background-color: var(--color-beige);
}
.slot--full {
  border: none;
  background-color: var(--color-app-inset);
}
.slot.slot--selected {
  border-color: var(--color-gold);
  background-color: var(--color-gold);
  font-weight: 700;
  color: var(--color-black);
}
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  padding-top: 18px;
}
.legend li {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  line-height: 18px;
  color: var(--color-gray-light);
}
.swatch {
  width: 14px;
  height: 14px;
  border-radius: 4px;
}
.swatch--free {
  border: 1px solid var(--color-black);
}
.swatch--full {
  background-color: var(--color-app-inset);
}
.swatch--selected {
  background-color: var(--color-gold);
}
.summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-top: 20px;
  padding: 16px 18px 16px 22px;
  background-color: var(--color-app-background);
  border-radius: 12px;
}
.summary__title {
  font-size: 18px;
  font-weight: 600;
  line-height: 24px;
}
.summary__price {
  font-size: 15px;
  line-height: 20px;
  color: var(--color-gray-light);
}

@media (max-width: 640px) {
  .card {
    padding: 20px 16px;
  }
  .summary {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
