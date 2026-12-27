<script setup lang="ts">
import { computed } from 'vue'
import { invoicePublicUrl } from '../domain/display'
import { formatMoney } from '../domain/format'
import { PAYMENT_STATUS_LABELS } from '../domain/statuses'
import type { ScenarioInvoiceView } from '../domain/scenarios'
import type { PaymentStatus } from '../domain/types'

const props = defineProps<{
  invoice: ScenarioInvoiceView
  payment: PaymentStatus
  filename: string
}>()

const invoiceUrl = computed(() => invoicePublicUrl(props.filename))
const downloadName = computed(() =>
  props.invoice.number ? `Счёт ${props.invoice.number}.pdf` : 'invoice-demo.pdf',
)
</script>

<template>
  <section class="rounded-2xl border border-line bg-surface p-5 shadow-sm">
    <h2 class="text-lg font-semibold text-ink">Оплата и счёт</h2>
    <p class="mt-2 text-sm text-ink-muted">
      {{ PAYMENT_STATUS_LABELS[payment] }}
    </p>

    <template v-if="invoice.available && invoice.number && invoice.amountKopecks !== null">
      <p class="mt-4 text-sm text-ink-muted">Счёт {{ invoice.number }}</p>
      <p class="mt-1 text-2xl font-semibold tabular-nums text-ink">
        {{ formatMoney(invoice.amountKopecks) }}
      </p>
      <p class="mt-2 text-sm text-ink-muted">{{ invoice.caption }}</p>
      <div class="mt-4 flex flex-wrap gap-3">
        <a
          class="inline-flex min-h-11 items-center rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand/90 active:bg-brand/80"
          :href="invoiceUrl"
          :download="downloadName"
        >
          Скачать счёт (PDF)
        </a>
        <a
          class="inline-flex min-h-11 items-center rounded-lg border border-line px-4 py-2 text-sm font-medium text-brand hover:bg-brand-soft active:bg-brand-soft"
          :href="invoiceUrl"
          target="_blank"
          rel="noopener"
        >
          Открыть
        </a>
      </div>
      <p class="mt-3 text-sm text-ink-muted">{{ invoice.note }}</p>
    </template>

    <p v-else class="mt-4 text-sm text-ink-muted">{{ invoice.caption }}</p>
  </section>
</template>
