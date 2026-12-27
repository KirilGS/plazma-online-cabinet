<script setup lang="ts">
import type { Payer } from '../domain/types'

defineProps<{
  payer: Payer
}>()
</script>

<template>
  <section class="rounded-2xl border border-line bg-surface p-5 shadow-sm">
    <h2 class="text-lg font-semibold text-ink">Реквизиты плательщика</h2>
    <dl class="mt-4 grid gap-3 text-sm md:grid-cols-2">
      <div>
        <dt class="text-ink-muted">Название</dt>
        <dd class="mt-1 text-ink">{{ payer.name }}</dd>
      </div>
      <div>
        <dt class="text-ink-muted">ИНН</dt>
        <dd class="mt-1 font-medium tabular-nums text-ink">{{ payer.inn }}</dd>
      </div>
      <div>
        <dt class="text-ink-muted">КПП</dt>
        <dd class="mt-1 font-medium tabular-nums text-ink">{{ payer.kpp }}</dd>
      </div>
      <div>
        <dt class="text-ink-muted">Адрес</dt>
        <dd class="mt-1 text-ink">{{ payer.address }}</dd>
      </div>
      <div>
        <dt class="text-ink-muted">Email</dt>
        <dd class="mt-1 text-ink">{{ payer.email }}</dd>
      </div>
    </dl>
    <p class="mt-4 text-sm text-ink-muted">{{ payer.note }}</p>
  </section>
</template>
