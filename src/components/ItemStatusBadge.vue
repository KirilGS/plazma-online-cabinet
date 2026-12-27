<script setup lang="ts">
import { computed } from 'vue'
import type { ItemViewStatus } from '../domain/types'

const props = defineProps<{
  status: ItemViewStatus
  label: string
}>()

const toneClass = computed(() => {
  if (props.status === 'matched') {
    return 'bg-status-done-soft text-status-done'
  }
  if (props.status === 'unavailable') {
    return 'bg-status-unavailable-soft text-status-unavailable'
  }
  return 'bg-status-pending-soft text-status-pending'
})
</script>

<template>
  <span
    class="inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium"
    :class="toneClass"
  >
    {{ label }}
  </span>
</template>
