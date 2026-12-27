<script setup lang="ts">
import type { Payer } from '../domain/types'

defineProps<{
  payer: Payer
}>()
</script>

<template>
  <section class="rounded-2xl border border-line bg-surface p-5 shadow-sm">
    <h2 class="text-lg font-semibold text-ink">Реквизиты плательщика</h2>
    <dl class="mt-4 grid gap-3 text-sm">
      <div class="grid gap-1 sm:grid-cols-[7.5rem_1fr] sm:items-baseline sm:gap-3">
        <dt class="text-ink-muted">Название</dt>
        <dd class="text-ink">{{ payer.name }}</dd>
      </div>
      <div class="grid gap-1 sm:grid-cols-[7.5rem_1fr] sm:items-baseline sm:gap-3">
        <dt class="text-ink-muted">ИНН</dt>
        <dd class="font-medium tabular-nums text-ink">{{ payer.inn }}</dd>
      </div>
      <div class="grid gap-1 sm:grid-cols-[7.5rem_1fr] sm:items-baseline sm:gap-3">
        <dt class="text-ink-muted">КПП</dt>
        <dd class="font-medium tabular-nums text-ink">{{ payer.kpp }}</dd>
      </div>
      <div class="grid gap-1 sm:grid-cols-[7.5rem_1fr] sm:items-baseline sm:gap-3">
        <dt class="text-ink-muted">Адрес</dt>
        <dd class="text-ink">{{ payer.address }}</dd>
      </div>
      <div class="grid gap-1 sm:grid-cols-[7.5rem_1fr] sm:items-baseline sm:gap-3">
        <dt class="text-ink-muted">Email</dt>
        <dd class="text-ink">{{ payer.email }}</dd>
      </div>
    </dl>
    <p class="mt-4 text-sm text-ink-muted">{{ payer.note }}</p>
  </section>
</template>
