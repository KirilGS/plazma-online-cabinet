<script setup lang="ts">
import type { ScenarioAnswers } from '../domain/scenarios'

defineProps<{
  answers: ScenarioAnswers
  buyerActionRequired: boolean
}>()
</script>

<template>
  <section class="rounded-2xl border border-line bg-surface p-5 shadow-sm">
    <h2 class="text-lg font-semibold text-ink">Что происходит с заявкой</h2>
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
