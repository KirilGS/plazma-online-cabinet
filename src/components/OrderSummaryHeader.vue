<script setup lang="ts">
defineProps<{
  orderNumber: string
  payerName: string
  matchedCount: number
  totalCount: number
}>()
</script>

<template>
  <header class="rounded-2xl border border-line bg-surface p-5 shadow-sm">
    <p class="text-sm text-ink-muted">Заявка</p>
    <h1 class="mt-1 text-3xl font-semibold text-brand">№{{ orderNumber }}</h1>
    <p class="mt-3 text-base text-ink">
      Плательщик: <span class="font-medium">{{ payerName }}</span>
    </p>
    <p class="mt-2 text-sm text-ink-muted">
      <template v-if="matchedCount === 0">
        Позиции ещё не обработаны: 0 из {{ totalCount }}
      </template>
      <template v-else>
        Подобрано {{ matchedCount }} из {{ totalCount }} позиций
      </template>
    </p>
  </header>
</template>
