<script setup lang="ts">
import DemoScenarioSwitcher from './components/DemoScenarioSwitcher.vue'
import InvoiceCard from './components/InvoiceCard.vue'
import OrderItemsTable from './components/OrderItemsTable.vue'
import OrderSummaryHeader from './components/OrderSummaryHeader.vue'
import OrderTotals from './components/OrderTotals.vue'
import PayerDetails from './components/PayerDetails.vue'
import ProcessingTracker from './components/ProcessingTracker.vue'
import ShippingSummary from './components/ShippingSummary.vue'
import StatusCard from './components/StatusCard.vue'
import TrainingNotice from './components/TrainingNotice.vue'
import { useScenario } from './composables/useScenario'
import { order } from './data/loadOrder'

const { scenarioId, view, setScenario } = useScenario(order)
</script>

<template>
  <div class="min-h-screen bg-paper text-ink">
    <TrainingNotice />
    <DemoScenarioSwitcher :current-id="scenarioId" @select="setScenario" />
    <p class="sr-only" role="status">
      {{ view.statusTitle }}. От вас: {{ view.answers.action }}
    </p>

    <main class="page-container grid gap-4 py-4">
      <OrderSummaryHeader
        :order-number="order.number"
        :payer-name="order.payer.name"
        :view="view"
        :filename="order.invoice.filename"
      />

      <StatusCard
        :answers="view.answers"
        :buyer-action-required="view.buyerActionRequired"
      />

      <ProcessingTracker :processing="view.processing" :payment="view.payment" />
      <OrderItemsTable :items="view.items" />
      <OrderTotals :totals="view.totals" />
      <ShippingSummary :items="view.items" :scenario-id="view.id" />
      <InvoiceCard
        :invoice="view.invoice"
        :payment-label="view.paymentLabel"
        :filename="order.invoice.filename"
      />
      <PayerDetails :payer="order.payer" />
    </main>

    <footer class="border-t border-line bg-surface">
      <div class="page-container py-4 text-sm text-ink-muted">
        <p>Заявка №{{ order.number }} · учебный прототип кабинета покупателя.</p>
        <p class="mt-1">
          Учебный прототип. Все реквизиты и документы вымышленные, счёт не
          предназначен для оплаты.
        </p>
      </div>
    </footer>
  </div>
</template>
