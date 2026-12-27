<script setup lang="ts">
import {
  displayLineTotal,
  displayShippingEta,
  displaySupplierOffer,
  displayUnitPrice,
} from '../domain/display'
import type { ItemView } from '../domain/scenarios'
import ItemStatusBadge from './ItemStatusBadge.vue'

defineProps<{
  item: ItemView
}>()
</script>

<template>
  <article class="rounded-2xl border border-line bg-surface p-4 shadow-sm">
    <div class="flex items-start justify-between gap-3">
      <p class="text-sm font-medium text-ink-muted">№{{ item.id }}</p>
      <ItemStatusBadge :status="item.viewStatus" :label="item.statusLabel" />
    </div>

    <p class="mt-3 text-xs uppercase tracking-wide text-ink-muted">Вы заказывали</p>
    <p class="mt-1 break-words text-sm text-ink-muted [overflow-wrap:anywhere]">
      {{ item.clientName }}
    </p>

    <p class="mt-3 text-xs uppercase tracking-wide text-ink-muted">
      Предложено поставщиком
    </p>
    <p class="mt-1 break-words text-base text-ink [overflow-wrap:anywhere]">
      {{ displaySupplierOffer(item.viewStatus, item.supplierName) }}
    </p>
    <p v-if="item.supplierSku" class="mt-1 text-sm text-ink-muted">
      Арт. {{ item.supplierSku }}
    </p>
    <p
      v-if="item.viewStatus === 'unavailable'"
      class="mt-2 text-sm text-ink-muted"
    >
      Подбор по заявке завершён. Эта позиция не входит в счёт и в итог.
    </p>

    <dl class="mt-4 grid grid-cols-2 gap-3 text-sm">
      <div>
        <dt class="text-ink-muted">Количество</dt>
        <dd class="mt-1 font-medium text-ink">{{ item.quantity }} {{ item.unit }}</dd>
      </div>
      <div>
        <dt class="text-ink-muted">Цена</dt>
        <dd class="mt-1 font-medium tabular-nums text-ink">
          {{ displayUnitPrice(item.viewStatus, item.unitPriceKopecks) }}
        </dd>
      </div>
      <div>
        <dt class="text-ink-muted">Сумма</dt>
        <dd class="mt-1 font-medium tabular-nums text-ink">
          {{ displayLineTotal(item.viewStatus, item.lineTotalKopecks) }}
        </dd>
      </div>
      <div>
        <dt class="text-ink-muted">Отгрузка</dt>
        <dd class="mt-1 text-ink">
          {{ displayShippingEta(item.viewStatus, item.shippingEta) }}
        </dd>
      </div>
    </dl>
  </article>
</template>
