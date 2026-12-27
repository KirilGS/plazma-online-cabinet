<script setup lang="ts">
import { computed } from 'vue'
import { invoicePublicUrl } from '../domain/display'
import { formatMoney } from '../domain/format'
import type { ScenarioInvoiceView, ScenarioView } from '../domain/scenarios'
import PaymentBadge from './PaymentBadge.vue'

const props = defineProps<{
  orderNumber: string
  payerName: string
  view: ScenarioView
  filename: string
}>()

const invoiceUrl = computed(() => invoicePublicUrl(props.filename))
const downloadName = computed(() =>
  props.view.invoice.number
    ? `Счёт ${props.view.invoice.number}.pdf`
    : 'invoice-demo.pdf',
)
const downloadLabel = computed(() =>
  props.view.buyerActionRequired
    ? 'Скачать счёт для оплаты (PDF)'
    : 'Скачать учебный счёт (PDF)',
)

function moneyLabel(invoice: ScenarioInvoiceView): string {
  if (invoice.amountKopecks === null) {
    return props.view.totals.title
  }
  return formatMoney(invoice.amountKopecks)
}
</script>

<template>
  <header class="rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1>
          <span class="block text-sm font-normal text-ink-muted">Заявка</span>
          <span class="mt-1 block text-3xl font-semibold text-brand">
            №{{ orderNumber }}
          </span>
        </h1>
        <p class="mt-2 text-sm text-ink">
          Плательщик: <span class="font-medium">{{ payerName }}</span>
        </p>
      </div>
      <PaymentBadge :tone="view.paymentTone" :label="view.paymentLabel" />
    </div>

    <h2 class="mt-3 text-xl font-semibold text-ink">{{ view.statusTitle }}</h2>

    <p class="mt-2 text-2xl font-semibold tabular-nums text-ink">
      <template v-if="view.totals.amountKopecks === null">
        {{ view.totals.title }}
      </template>
      <template v-else>
        {{ view.totals.preliminary ? 'Предварительный итог' : 'Итого' }}:
        {{ moneyLabel(view.invoice) }}
      </template>
    </p>
    <p class="mt-1 text-sm text-ink-muted">{{ view.totals.caption }}</p>
    <p class="mt-2 text-sm text-ink">
      <span class="font-semibold">От вас: </span>
      <span :class="view.buyerActionRequired ? 'font-medium text-pay-wait' : ''">
        {{ view.answers.action }}
      </span>
    </p>
    <a
      v-if="view.buyerActionRequired"
      class="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-brand underline-offset-2 hover:underline"
      href="#payment-invoice"
    >
      Перейти к счёту
    </a>

    <div v-if="view.invoice.available" class="mt-3 flex flex-wrap gap-3">
      <a
        class="inline-flex min-h-11 items-center rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand/90 active:bg-brand/80"
        :href="invoiceUrl"
        :download="downloadName"
      >
        {{ downloadLabel }}
      </a>
      <a
        class="inline-flex min-h-11 items-center rounded-lg border border-line px-4 py-2 text-sm font-medium text-brand hover:bg-brand-soft active:bg-brand-soft"
        :href="invoiceUrl"
        target="_blank"
        rel="noopener"
      >
        Открыть учебный PDF в новой вкладке
      </a>
    </div>
    <p
      v-if="view.invoice.available && view.buyerActionRequired"
      class="mt-2 text-sm text-ink-muted"
    >
      Оплаты в прототипе нет: кнопка скачивает учебный счёт
    </p>
    <p v-else-if="!view.invoice.available" class="mt-3 text-sm text-ink-muted">
      {{ view.invoice.caption }}
    </p>
  </header>
</template>
