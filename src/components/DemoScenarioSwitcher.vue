<script setup lang="ts">
import { SCENARIOS } from '../domain/scenarios'
import type { ScenarioId } from '../domain/types'

defineProps<{
  currentId: ScenarioId
}>()

const emit = defineEmits<{
  select: [id: ScenarioId]
}>()
</script>

<template>
  <section
    class="border-b border-dashed border-demo/40 bg-demo-soft"
    aria-label="Демонстрация состояний"
  >
    <div class="page-container py-3">
      <p class="text-xs font-semibold uppercase tracking-wide text-demo">
        Демонстрация состояний
      </p>
      <p class="mt-1 text-sm text-ink-muted">
        Инструмент просмотра для проверки интерфейса, не часть кабинета
        покупателя.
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
  </section>
</template>
