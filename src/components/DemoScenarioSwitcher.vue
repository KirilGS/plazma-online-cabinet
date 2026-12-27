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
</script>

<template>
  <details class="border-b border-dashed border-demo/40 bg-demo-soft">
    <summary
      class="page-container flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 text-sm text-demo"
    >
      <span>
        <span class="font-semibold">Демо: сменить сценарий</span>
        <span class="ml-2 text-ink-muted">{{ currentLabel }}</span>
      </span>
      <span aria-hidden="true">▾</span>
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
