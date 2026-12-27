<script setup lang="ts">
import { computed } from 'vue'
import { formatMoney, formatShippingEta } from '../domain/format'
import { groupItemsByShippingEta } from '../domain/totals'
import type { ItemView } from '../domain/scenarios'

const props = defineProps<{
  items: ItemView[]
}>()

const summary = computed(() => groupItemsByShippingEta(props.items))

function formatItemRange(ids: number[]): string {
  if (ids.length === 0) {
    return ''
  }
  if (ids.length === 1) {
    return `позиция ${ids[0]}`
  }
  return `позиции ${ids[0]}–${ids[ids.length - 1]}`
}
</script>

<template>
  <section class="rounded-2xl border border-line bg-surface p-5 shadow-sm">
    <h2 class="text-lg font-semibold text-ink">Сроки отгрузки</h2>
    <p class="mt-2 text-sm text-ink-muted">
      Срок отсчитывается <span class="font-medium text-ink">после оплаты</span>.
    </p>
    <ul class="mt-3 grid gap-2 text-sm text-ink">
      <li v-for="group in summary.groups" :key="group.shippingEta">
        {{ formatItemRange(group.itemIds) }} —
        {{ formatShippingEta(group.shippingEta) }},
        {{ formatMoney(group.totalKopecks) }}
      </li>
      <li v-if="summary.pendingItemIds.length > 0">
        {{ formatItemRange(summary.pendingItemIds) }} — срок уточняется
      </li>
    </ul>
  </section>
</template>
