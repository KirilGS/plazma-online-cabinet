import { describe, expect, test } from 'vitest'
import { order, parseOrder } from '../data/loadOrder'
import { formatMoney, pluralizePositions } from './format'
import {
  SCENARIOS,
  buildScenarioView,
  parseScenarioQuery,
} from './scenarios'
import {
  TRACKER_STEPS,
  getTrackerStepState,
  isReadyToShipAllowed,
} from './statuses'
import {
  formatItemIdList,
  groupItemsByShippingEta,
  sumPricedItemsKopecks,
  totalsMatchOrder,
} from './totals'

function normalizeMoney(value: string): string {
  return value.replace(/[\u00a0\u202f]/g, ' ')
}

describe('order arithmetic', () => {
  test('sums line totals of items 1-9 to 13178600 kopecks', () => {
    const pricedItems = order.items.filter((item) => item.id !== 10)
    expect(sumPricedItemsKopecks(pricedItems)).toBe(13178600)
  })

  test('matches order.totalKopecks', () => {
    expect(sumPricedItemsKopecks(order.items)).toBe(order.totalKopecks)
    expect(totalsMatchOrder(order.items, order.totalKopecks)).toBe(true)
    expect(order.totalKopecks).toBe(13178600)
  })

  test('keeps unit price times quantity equal to line total for matched items', () => {
    for (const item of order.items) {
      if (item.status !== 'matched') {
        continue
      }
      expect(item.unitPriceKopecks).not.toBeNull()
      expect(item.lineTotalKopecks).not.toBeNull()
      expect((item.unitPriceKopecks ?? 0) * item.quantity).toBe(
        item.lineTotalKopecks,
      )
    }
  })
})

describe('formatMoney', () => {
  test('formats 13178600 as 131 786,00 ₽', () => {
    expect(normalizeMoney(formatMoney(13178600))).toBe('131 786,00 ₽')
  })

  test('accepts a number and rejects non-integer kopecks', () => {
    expect(normalizeMoney(formatMoney(0))).toBe('0,00 ₽')
    expect(() => formatMoney(10.5)).toThrow()
  })
})

describe('pluralizePositions', () => {
  test('uses Russian plural forms', () => {
    expect(pluralizePositions(1)).toBe('позиция')
    expect(pluralizePositions(2)).toBe('позиции')
    expect(pluralizePositions(5)).toBe('позиций')
    expect(pluralizePositions(10)).toBe('позиций')
    expect(pluralizePositions(21)).toBe('позиция')
  })
})

describe('pending item 10', () => {
  test('keeps offer fields null, not zero or empty string', () => {
    const item = order.items.find((entry) => entry.id === 10)
    expect(item).toBeDefined()
    expect(item?.unitPriceKopecks).toBeNull()
    expect(item?.lineTotalKopecks).toBeNull()
    expect(item?.shippingEta).toBeNull()
    expect(item?.supplierName).toBeNull()
    expect(item?.supplierSku).toBeNull()
    expect(item?.unitPriceKopecks).not.toBe(0)
    expect(item?.lineTotalKopecks).not.toBe(0)
    expect(item?.supplierName).not.toBe('')
  })
})

describe('shipping eta groups', () => {
  test('groups items 1-7 and 8-9 separately and leaves item 10 without eta', () => {
    const summary = groupItemsByShippingEta(order.items)
    const shortGroup = summary.groups.find(
      (group) => group.shippingEta === '2-3 рабочих дня после оплаты',
    )
    const longGroup = summary.groups.find(
      (group) => group.shippingEta === '5-7 рабочих дней после оплаты',
    )

    expect(shortGroup?.itemIds).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(shortGroup?.totalKopecks).toBe(6584400)
    expect(longGroup?.itemIds).toEqual([8, 9])
    expect(longGroup?.totalKopecks).toBe(6594200)
    expect(summary.pendingItemIds).toEqual([10])
  })
})

describe('scenarios', () => {
  test('scenario B shows 9 matched items, item 10 pending, preliminary invoice', () => {
    const view = buildScenarioView(order, 'matching')
    const pending = view.items.find((item) => item.id === 10)

    expect(view.items.filter((item) => item.viewStatus === 'matched')).toHaveLength(
      9,
    )
    expect(pending?.viewStatus).toBe('pending')
    expect(view.payment).toBe('awaiting_payment')
    expect(view.paymentLabel).toBe(
      'Предварительный счёт · оплачивать пока не нужно',
    )
    expect(view.answers.action).toContain('Оплачивать пока не нужно')
    expect(view.invoice.available).toBe(true)
    expect(view.invoice.preliminary).toBe(true)
    expect(view.totals.preliminary).toBe(true)
    expect(view.totals.amountKopecks).toBe(13178600)
  })

  test('scenario A hides prices, invoice and payable amount', () => {
    const view = buildScenarioView(order, 'received')

    expect(view.items).toHaveLength(10)
    expect(view.items.every((item) => item.viewStatus === 'awaiting')).toBe(true)
    expect(view.items.every((item) => item.unitPriceKopecks === null)).toBe(true)
    expect(view.payment).toBe('not_issued')
    expect(view.totals.amountKopecks).toBeNull()
    expect(view.invoice.available).toBe(false)
  })

  test('scenarios C-E mark item 10 unavailable and keep total 13178600', () => {
    for (const scenarioId of ['offer_ready', 'paid', 'ready_to_ship'] as const) {
      const view = buildScenarioView(order, scenarioId)
      const item10 = view.items.find((item) => item.id === 10)
      const summary = groupItemsByShippingEta(view.items)

      expect(item10?.viewStatus).toBe('unavailable')
      expect(item10?.unitPriceKopecks).toBeNull()
      expect(item10?.lineTotalKopecks).toBeNull()
      expect(view.totals.amountKopecks).toBe(13178600)
      expect(view.totals.caption).toBe('9 в счёте, 1 без предложения')
      expect(view.invoice.available).toBe(true)
      expect(view.invoice.preliminary).toBe(false)
      expect(summary.excludedItemIds).toEqual([10])
      expect(summary.pendingItemIds).toEqual([])
      expect(view.answers.action).not.toContain('оплатить счёт')
    }
  })

  test('offer_ready separates the real next step from the prototype action', () => {
    const view = buildScenarioView(order, 'offer_ready')

    expect(view.answers.next).toBe(
      'В реальном заказе следующим шагом была бы оплата',
    )
    expect(view.answers.action).toBe('Скачать учебный счёт')
  })

  test('paid does not treat the invoice step as current', () => {
    const paid = buildScenarioView(order, 'paid')
    const shipping = buildScenarioView(order, 'ready_to_ship')

    expect(paid.statusTitle).toBe('Оплата получена · передаём заказ на отгрузку')
    expect(getTrackerStepState(paid.processing, 'offer_ready', paid.payment)).toBe(
      'done',
    )
    expect(getTrackerStepState(paid.processing, 'shipping', paid.payment)).toBe(
      'upcoming',
    )
    expect(shipping.statusTitle).toBe('Заказ комплектуется')
    expect(
      getTrackerStepState(shipping.processing, 'shipping', shipping.payment),
    ).toBe('current')
  })

  test('ready_to_ship is allowed only when payment is paid', () => {
    expect(isReadyToShipAllowed('paid')).toBe(true)
    expect(isReadyToShipAllowed('awaiting_payment')).toBe(false)
    expect(isReadyToShipAllowed('not_issued')).toBe(false)
    expect(buildScenarioView(order, 'ready_to_ship').payment).toBe('paid')
  })

  test('does not mutate the source order', () => {
    const snapshot = structuredClone(order)
    buildScenarioView(order, 'received')
    buildScenarioView(order, 'matching')
    buildScenarioView(order, 'offer_ready')
    buildScenarioView(order, 'paid')
    buildScenarioView(order, 'ready_to_ship')
    expect(order).toEqual(snapshot)
  })
})

describe('every scenario', () => {
  const scenarioIds = SCENARIOS.map((scenario) => scenario.id)

  function collectTexts(value: unknown): string[] {
    if (typeof value === 'string') {
      return [value]
    }
    if (Array.isArray(value)) {
      return value.flatMap(collectTexts)
    }
    if (typeof value === 'object' && value !== null) {
      return Object.values(value).flatMap(collectTexts)
    }
    return []
  }

  test.each(scenarioIds)('%s: texts for the buyer are complete', (scenarioId) => {
    const view = buildScenarioView(order, scenarioId)

    for (const answer of Object.values(view.answers)) {
      expect(answer.trim().length).toBeGreaterThan(3)
    }
    for (const text of collectTexts(view)) {
      expect(text).not.toMatch(/null|undefined|NaN/)
    }
  })

  test.each(scenarioIds)(
    '%s: the invoice and the total never disagree',
    (scenarioId) => {
      const view = buildScenarioView(order, scenarioId)

      expect(view.invoice.amountKopecks).toBe(view.totals.amountKopecks)
      expect(view.invoice.available).toBe(view.payment !== 'not_issued')
      expect(view.invoice.number === null).toBe(!view.invoice.available)
      if (view.totals.amountKopecks !== null) {
        expect(view.totals.amountKopecks).toBe(order.totalKopecks)
        expect(view.totals.title).toContain(formatMoney(order.totalKopecks))
      }
    },
  )

  test.each(scenarioIds)(
    '%s: tracker steps go from done to current to upcoming',
    (scenarioId) => {
      const view = buildScenarioView(order, scenarioId)
      const states = TRACKER_STEPS.map((step) =>
        getTrackerStepState(view.processing, step.id, view.payment),
      )
      const rank = { done: 0, current: 1, upcoming: 2 } as const
      const ranks = states.map((state) => rank[state])

      expect(ranks).toEqual([...ranks].sort((a, b) => a - b))
      expect(
        states.filter((state) => state === 'current').length,
      ).toBeLessThanOrEqual(1)
    },
  )

  test('only the ready offer asks the buyer to act', () => {
    const asking = scenarioIds.filter(
      (scenarioId) => buildScenarioView(order, scenarioId).buyerActionRequired,
    )
    expect(asking).toEqual(['offer_ready'])
  })

  test('says in words when nothing is required from the buyer', () => {
    for (const scenarioId of ['received', 'paid', 'ready_to_ship'] as const) {
      expect(buildScenarioView(order, scenarioId).answers.action).toMatch(
        /^Действий не требуется/,
      )
    }
  })

  test('payment is never reported as received before the offer is ready', () => {
    for (const scenarioId of scenarioIds) {
      const view = buildScenarioView(order, scenarioId)
      if (view.payment === 'paid') {
        expect(['offer_ready', 'ready_to_ship']).toContain(view.processing)
        expect(view.items.some((item) => item.viewStatus === 'pending')).toBe(
          false,
        )
      }
    }
  })
})

describe('shipping labels', () => {
  test('lists non-contiguous item ids instead of a range', () => {
    expect(formatItemIdList([1, 3, 5])).toBe('позиции 1, 3, 5')
  })

  test('shortens only an unbroken run of ids to a range', () => {
    expect(formatItemIdList([1, 2, 3, 4, 5, 6, 7])).toBe('позиции 1–7')
    expect(formatItemIdList([8, 9])).toBe('позиции 8, 9')
    expect(formatItemIdList([1, 2, 3, 5, 7, 8, 9, 10])).toBe(
      'позиции 1–3, 5, 7–10',
    )
    expect(formatItemIdList([10])).toBe('позиция 10')
    expect(formatItemIdList([])).toBe('')
  })

  test('keeps an excluded item out of shipping groups', () => {
    const view = buildScenarioView(order, 'offer_ready')
    const summary = groupItemsByShippingEta(view.items)

    expect(summary.groups.map((group) => group.itemIds)).toEqual([
      [1, 2, 3, 4, 5, 6, 7],
      [8, 9],
    ])
    expect(summary.excludedItemIds).toEqual([10])
  })
})

describe('order validation', () => {
  function invalidOrder(mutate: (value: Record<string, unknown>) => void) {
    const copy = structuredClone(order) as unknown as Record<string, unknown>
    mutate(copy)
    return copy
  }

  test('rejects duplicate ids, fractional money and inconsistent offers', () => {
    expect(() =>
      parseOrder(
        invalidOrder((value) => {
          const items = value.items as Array<Record<string, unknown>>
          items[1] = { ...items[1], id: items[0]?.id }
        }),
      ),
    ).toThrow(/уникальн/)

    expect(() =>
      parseOrder(
        invalidOrder((value) => {
          value.totalKopecks = 13178600.5
        }),
      ),
    ).toThrow(/целым/)

    expect(() =>
      parseOrder(
        invalidOrder((value) => {
          const items = value.items as Array<Record<string, unknown>>
          items[9] = { ...items[9], unitPriceKopecks: 100 }
        }),
      ),
    ).toThrow(/без предложения/)
  })
})

describe('scenario query parsing', () => {
  test('maps paid to D, unknown and empty values to B', () => {
    expect(parseScenarioQuery('paid')).toBe('paid')
    expect(parseScenarioQuery('foo')).toBe('matching')
    expect(parseScenarioQuery('')).toBe('matching')
    expect(parseScenarioQuery(null)).toBe('matching')
    expect(parseScenarioQuery(undefined)).toBe('matching')
  })
})
