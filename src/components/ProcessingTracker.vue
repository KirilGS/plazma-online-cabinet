<script setup lang="ts">
import {
  TRACKER_STEPS,
  getTrackerStepCaption,
  getTrackerStepState,
  type TrackerStepState,
} from '../domain/statuses'
import type { PaymentStatus, ProcessingStatus } from '../domain/types'

const props = defineProps<{
  processing: ProcessingStatus
  payment: PaymentStatus
}>()

function markerClass(state: TrackerStepState): string {
  if (state === 'done') {
    return 'border-status-done bg-status-done text-white'
  }
  if (state === 'current') {
    return 'border-status-current bg-status-current text-white'
  }
  return 'border-line bg-surface text-status-next'
}

function stepState(stepId: (typeof TRACKER_STEPS)[number]['id']): TrackerStepState {
  return getTrackerStepState(props.processing, stepId, props.payment)
}

function stepCaption(stepId: (typeof TRACKER_STEPS)[number]['id']): string {
  return getTrackerStepCaption(
    props.processing,
    props.payment,
    stepId,
    stepState(stepId),
  )
}
</script>

<template>
  <section class="rounded-2xl border border-line bg-surface p-5 shadow-sm">
    <h2 class="text-lg font-semibold text-ink">Этапы обработки</h2>
    <ol class="mt-4 grid gap-3 md:grid-cols-5">
      <li
        v-for="(step, index) in TRACKER_STEPS"
        :key="step.id"
        class="flex items-start gap-3 md:flex-col md:items-center md:text-center"
        :aria-current="stepState(step.id) === 'current' ? 'step' : undefined"
      >
        <span
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold"
          :class="markerClass(stepState(step.id))"
          aria-hidden="true"
        >
          {{ stepState(step.id) === 'done' ? '✓' : index + 1 }}
        </span>
        <div>
          <p class="font-medium text-ink">{{ step.label }}</p>
          <p class="text-sm text-ink-muted">{{ stepCaption(step.id) }}</p>
        </div>
      </li>
    </ol>
  </section>
</template>
