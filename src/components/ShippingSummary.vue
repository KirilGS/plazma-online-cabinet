<script setup lang="ts">
import { computed } from 'vue'
import { formatMoney, formatShippingEta } from '../domain/format'
import type { ItemView } from '../domain/scenarios'
import { formatItemIdList, groupItemsByShippingEta } from '../domain/totals'
import type { ScenarioId } from '../domain/types'

const props = defineProps<{
  items: ItemView[]
  scenarioId: ScenarioId
}>()

const summary = computed(() => groupItemsByShippingEta(props.items))
const beforeMatching = computed(() => props.scenarioId === 'received')
</script>

<template>
  <section class="rounded-2xl border border-line bg-surface p-5 shadow-sm">
    <h2 class="text-lg font-semibold text-ink">Сроки отгрузки</h2>
    <p v-if="beforeMatching" class="mt-2 text-sm text-ink-muted">
      Сроки появятся после подбора.
    </p>
    <template v-else>
      <p class="mt-2 text-sm text-ink-muted">
        Срок отсчитывается <span class="font-medium text-ink">после оплаты</span>.
      </p>
      <ul class="mt-3 grid gap-2 text-sm text-ink">
        <li v-for="group in summary.groups" :key="group.shippingEta">
          {{ formatItemIdList(group.itemIds) }} —
          {{ formatShippingEta(group.shippingEta) }},
          {{ formatMoney(group.totalKopecks) }}
        </li>
        <li v-if="summary.pendingItemIds.length > 0">
          {{ formatItemIdList(summary.pendingItemIds) }} — уточняется
        </li>
      </ul>
    </template>
  </section>
</template>
