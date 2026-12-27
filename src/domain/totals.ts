import type { ItemViewStatus, OrderItem } from './types'

export interface ShippingEtaGroup {
  shippingEta: string
  itemIds: number[]
  totalKopecks: number
}

export interface ShippingSummary {
  groups: ShippingEtaGroup[]
  pendingItemIds: number[]
  excludedItemIds: number[]
}

export function sumPricedItemsKopecks(
  items: ReadonlyArray<Pick<OrderItem, 'lineTotalKopecks'>>,
): number {
  return items.reduce((sum, item) => {
    if (item.lineTotalKopecks === null) {
      return sum
    }
    return sum + item.lineTotalKopecks
  }, 0)
}

export function countMatchedItems(
  items: ReadonlyArray<Pick<OrderItem, 'status'>>,
): number {
  return items.filter((item) => item.status === 'matched').length
}

const MIN_RANGE_LENGTH = 3

// Only an unbroken run of ids is shown as a range: 1, 3, 5 must never read as "1–5".
function collapseConsecutiveIds(ids: readonly number[]): string[] {
  const parts: string[] = []
  let runStart = 0

  for (let index = 1; index <= ids.length; index += 1) {
    const previous = ids[index - 1]
    const current = ids[index]
    if (
      previous !== undefined &&
      current !== undefined &&
      current === previous + 1
    ) {
      continue
    }

    const run = ids.slice(runStart, index)
    if (run.length >= MIN_RANGE_LENGTH) {
      parts.push(`${run[0]}–${run[run.length - 1]}`)
    } else {
      parts.push(...run.map(String))
    }
    runStart = index
  }

  return parts
}

export function formatItemIdList(ids: readonly number[]): string {
  if (ids.length === 0) {
    return ''
  }
  if (ids.length === 1) {
    return `позиция ${ids[0]}`
  }
  return `позиции ${collapseConsecutiveIds(ids).join(', ')}`
}

export function groupItemsByShippingEta(
  items: ReadonlyArray<
    Pick<OrderItem, 'id' | 'shippingEta' | 'lineTotalKopecks'> & {
      viewStatus?: ItemViewStatus
    }
  >,
): ShippingSummary {
  const groups = new Map<string, ShippingEtaGroup>()
  const pendingItemIds: number[] = []
  const excludedItemIds: number[] = []

  for (const item of items) {
    if (item.viewStatus === 'unavailable') {
      excludedItemIds.push(item.id)
      continue
    }

    if (item.viewStatus === 'awaiting' || item.shippingEta === null) {
      pendingItemIds.push(item.id)
      continue
    }

    const existing = groups.get(item.shippingEta)
    const lineTotal = item.lineTotalKopecks ?? 0

    if (existing) {
      existing.itemIds.push(item.id)
      existing.totalKopecks += lineTotal
      continue
    }

    groups.set(item.shippingEta, {
      shippingEta: item.shippingEta,
      itemIds: [item.id],
      totalKopecks: lineTotal,
    })
  }

  return {
    groups: [...groups.values()],
    pendingItemIds,
    excludedItemIds,
  }
}

export function totalsMatchOrder(
  items: ReadonlyArray<Pick<OrderItem, 'lineTotalKopecks'>>,
  totalKopecks: number,
): boolean {
  return sumPricedItemsKopecks(items) === totalKopecks
}
