<script setup lang="ts">
import type { HealthResponse } from '@allpadel/shared-contracts';
import { onMounted, ref } from 'vue';
import { apiGet } from '../shared/api/http-client';

const apiVersion = ref<string | null>(null);

onMounted(async () => {
  try {
    apiVersion.value = (await apiGet<HealthResponse>('/health')).version;
  } catch {
    apiVersion.value = null;
  }
});
</script>

<template>
  <main>
    <h1>All Padel</h1>
    <p v-if="apiVersion">API connectée (v{{ apiVersion }})</p>
  </main>
</template>
