<script setup lang="ts">
import {
  displayLineTotal,
  displayShippingEta,
  displaySupplierOffer,
  displayUnitPrice,
} from '../domain/display'
import type { ItemView } from '../domain/scenarios'
import ItemStatusBadge from './ItemStatusBadge.vue'
import OrderItemCard from './OrderItemCard.vue'

defineProps<{
  items: ItemView[]
}>()
</script>

<template>
  <section>
    <h2 class="text-lg font-semibold text-ink">Позиции заявки ({{ items.length }})</h2>

    <div class="mt-4 hidden overflow-x-auto rounded-2xl border border-line bg-surface shadow-sm lg:block">
      <table class="w-full table-fixed border-collapse text-left text-sm">
        <colgroup>
          <col class="w-12" />
          <col />
          <col class="w-20" />
          <col class="w-28" />
          <col class="w-32" />
          <col class="w-40" />
          <col class="w-56" />
        </colgroup>
        <thead class="bg-paper text-ink-muted">
          <tr>
            <th scope="col" class="px-3 py-3 font-medium">№</th>
            <th scope="col" class="px-3 py-3 font-medium">Позиция</th>
            <th scope="col" class="whitespace-nowrap px-3 py-3 text-right font-medium">
              Кол-во
            </th>
            <th scope="col" class="px-3 py-3 text-right font-medium">Цена</th>
            <th scope="col" class="px-3 py-3 text-right font-medium">Сумма</th>
            <th scope="col" class="px-3 py-3 font-medium">Срок отгрузки</th>
            <th scope="col" class="px-3 py-3 font-medium">Статус</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="item in items"
            :key="item.id"
            class="border-t border-line align-top"
          >
            <td class="px-3 py-4 font-medium text-ink">{{ item.id }}</td>
            <td class="px-3 py-4">
              <p class="text-xs uppercase tracking-wide text-ink-muted">
                Вы заказывали
              </p>
              <p class="mt-1 break-words text-ink-muted [overflow-wrap:anywhere]">
                {{ item.clientName }}
              </p>
              <p class="mt-3 text-xs uppercase tracking-wide text-ink-muted">
                Предложено поставщиком
              </p>
              <p class="mt-1 break-words text-ink [overflow-wrap:anywhere]">
                {{ displaySupplierOffer(item.viewStatus, item.supplierName) }}
              </p>
              <p v-if="item.supplierSku" class="mt-1 text-ink-muted">
                Арт. {{ item.supplierSku }}
              </p>
              <p
                v-if="item.viewStatus === 'unavailable'"
                class="mt-2 text-sm text-ink-muted"
              >
                Подбор по заявке завершён. Эта позиция не входит в счёт и в итог.
              </p>
            </td>
            <td class="whitespace-nowrap px-3 py-4 text-right tabular-nums text-ink">
              {{ item.quantity }} {{ item.unit }}
            </td>
            <td class="whitespace-nowrap px-3 py-4 text-right tabular-nums text-ink">
              {{ displayUnitPrice(item.viewStatus, item.unitPriceKopecks) }}
            </td>
            <td class="whitespace-nowrap px-3 py-4 text-right tabular-nums text-ink">
              {{ displayLineTotal(item.viewStatus, item.lineTotalKopecks) }}
            </td>
            <td class="px-3 py-4 text-ink">
              {{ displayShippingEta(item.viewStatus, item.shippingEta) }}
            </td>
            <td class="px-3 py-4">
              <ItemStatusBadge :status="item.viewStatus" :label="item.statusLabel" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-4 grid gap-3 lg:hidden">
      <OrderItemCard v-for="item in items" :key="item.id" :item="item" />
    </div>
  </section>
</template>
