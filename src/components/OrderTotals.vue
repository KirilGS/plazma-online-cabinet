<script setup lang="ts">
import type { ScenarioTotalsView } from '../domain/scenarios'

defineProps<{
  totals: ScenarioTotalsView
}>()
</script>

<template>
  <section class="rounded-2xl border border-line bg-surface p-5 shadow-sm">
    <h2 class="text-lg font-semibold text-ink">{{ totals.title }}</h2>
    <p class="mt-2 text-sm text-ink-muted">{{ totals.caption }}</p>
    <p class="mt-3 text-sm text-ink">{{ totals.explanation }}</p>
  </section>
</template>
