import type { OrderItem } from './types'

export interface ShippingEtaGroup {
  shippingEta: string
  itemIds: number[]
  totalKopecks: number
}

export interface ShippingSummary {
  groups: ShippingEtaGroup[]
  pendingItemIds: number[]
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

export function groupItemsByShippingEta(
  items: ReadonlyArray<
    Pick<OrderItem, 'id' | 'shippingEta' | 'lineTotalKopecks'>
  >,
): ShippingSummary {
  const groups = new Map<string, ShippingEtaGroup>()
  const pendingItemIds: number[] = []

  for (const item of items) {
    if (item.shippingEta === null) {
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
  }
}

export function totalsMatchOrder(
  items: ReadonlyArray<Pick<OrderItem, 'lineTotalKopecks'>>,
  totalKopecks: number,
): boolean {
  return sumPricedItemsKopecks(items) === totalKopecks
}
