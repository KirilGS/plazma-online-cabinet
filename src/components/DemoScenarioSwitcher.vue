<script setup lang="ts">
import { computed } from 'vue'
import { SCENARIOS } from '../domain/scenarios'
import type { ScenarioId } from '../domain/types'

const props = defineProps<{
  currentId: ScenarioId
}>()

const emit = defineEmits<{
  select: [id: ScenarioId]
}>()

const currentLabel = computed(
  () => SCENARIOS.find((scenario) => scenario.id === props.currentId)?.label ?? '',
)

// On a phone the panel stays collapsed so the order itself fits the first screen;
// on wider screens the reviewer sees all states without an extra click.
const initiallyOpen = window.matchMedia('(min-width: 768px)').matches
</script>

<template>
  <details
    class="group border-b border-dashed border-demo/40 bg-demo-soft"
    :open="initiallyOpen"
  >
    <summary
      class="page-container flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 text-sm text-demo [&::-webkit-details-marker]:hidden"
    >
      <span class="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span class="font-semibold">Демо: сменить сценарий</span>
        <span class="whitespace-nowrap text-ink-muted">{{ currentLabel }}</span>
      </span>
      <span aria-hidden="true" class="transition-transform group-open:rotate-180">
        ▾
      </span>
    </summary>
    <div class="page-container pb-3">
      <p class="text-sm text-ink-muted">
        Инструмент просмотра, не часть кабинета покупателя. Прямые ссылки
        сохраняются в адресе страницы.
      </p>
      <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="Сценарии заявки">
        <button
          v-for="scenario in SCENARIOS"
          :key="scenario.id"
          type="button"
          class="min-h-11 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors"
          :class="
            currentId === scenario.id
              ? 'border-brand bg-brand text-white active:bg-brand/90'
              : 'border-line bg-surface text-ink hover:bg-brand-soft active:bg-brand-soft'
          "
          :aria-pressed="currentId === scenario.id"
          @click="emit('select', scenario.id)"
        >
          {{ scenario.label }}
        </button>
      </div>
    </div>
  </details>
</template>
