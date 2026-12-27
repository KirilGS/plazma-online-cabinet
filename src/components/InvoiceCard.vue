<script setup lang="ts">
import type { ScenarioInvoiceView } from '../domain/scenarios'

defineProps<{
  invoice: ScenarioInvoiceView
  paymentLabel: string
}>()
</script>

<template>
  <section
    id="payment-invoice"
    class="rounded-2xl border border-line bg-surface p-5 shadow-sm"
  >
    <h2 class="text-lg font-semibold text-ink">Оплата и счёт</h2>
    <p class="mt-2 text-sm text-ink-muted">{{ paymentLabel }}</p>

    <template v-if="invoice.available && invoice.number">
      <p class="mt-4 text-sm text-ink-muted">Счёт {{ invoice.number }}</p>
      <p class="mt-2 text-sm text-ink-muted">{{ invoice.caption }}</p>
      <p class="mt-3 text-sm text-ink-muted">{{ invoice.note }}</p>
    </template>

    <p v-else class="mt-4 text-sm text-ink-muted">{{ invoice.caption }}</p>
  </section>
</template>
