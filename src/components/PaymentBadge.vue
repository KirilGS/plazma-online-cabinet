<script setup lang="ts">
import { computed } from 'vue'
import { PAYMENT_STATUS_LABELS } from '../domain/statuses'
import type { PaymentStatus } from '../domain/types'

const props = defineProps<{
  status: PaymentStatus
}>()

const toneClass = computed(() => {
  if (props.status === 'paid') {
    return 'bg-pay-done-soft text-pay-done'
  }
  if (props.status === 'awaiting_payment') {
    return 'bg-pay-wait-soft text-pay-wait'
  }
  return 'bg-pay-none-soft text-pay-none'
})
</script>

<template>
  <p
    class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium"
    :class="toneClass"
  >
    <span aria-hidden="true">₽</span>
    <span>Оплата: {{ PAYMENT_STATUS_LABELS[status] }}</span>
  </p>
</template>
