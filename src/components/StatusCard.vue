<script setup lang="ts">
import { PROCESSING_STATUS_LABELS } from '../domain/statuses'
import type { ScenarioAnswers } from '../domain/scenarios'
import type { PaymentStatus, ProcessingStatus } from '../domain/types'
import PaymentBadge from './PaymentBadge.vue'

defineProps<{
  processing: ProcessingStatus
  payment: PaymentStatus
  answers: ScenarioAnswers
  buyerActionRequired: boolean
}>()
</script>

<template>
  <section class="rounded-2xl border border-line bg-surface p-5 shadow-sm">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <p class="text-sm text-ink-muted">Обработка заявки</p>
        <h2 class="mt-1 text-xl font-semibold text-ink">
          {{ PROCESSING_STATUS_LABELS[processing] }}
        </h2>
      </div>
      <PaymentBadge :status="payment" />
    </div>

    <dl class="mt-4 grid gap-3 text-sm">
      <div>
        <dt class="font-medium text-ink">Что пройдено</dt>
        <dd class="mt-1 text-ink-muted">{{ answers.done }}</dd>
      </div>
      <div>
        <dt class="font-medium text-ink">Что сейчас</dt>
        <dd class="mt-1 text-ink-muted">{{ answers.now }}</dd>
      </div>
      <div>
        <dt class="font-medium text-ink">Что дальше</dt>
        <dd class="mt-1 text-ink-muted">{{ answers.next }}</dd>
      </div>
      <div>
        <dt class="font-medium text-ink">От вас</dt>
        <dd
          class="mt-1"
          :class="buyerActionRequired ? 'font-medium text-pay-wait' : 'text-ink-muted'"
        >
          {{ answers.action }}
        </dd>
      </div>
    </dl>
  </section>
</template>
