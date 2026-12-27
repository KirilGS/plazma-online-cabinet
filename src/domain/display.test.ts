import { describe, expect, test } from 'vitest'
import { order } from '../data/loadOrder'
import {
  displayLineTotal,
  displayShippingEta,
  displaySupplierOffer,
  displayUnitPrice,
  invoicePublicUrl,
} from './display'
import { SCENARIOS, buildScenarioView } from './scenarios'

const FORBIDDEN_TEXT = /null|undefined|NaN/

describe('display of a missing offer', () => {
  test('shows a pending price as text, never as money', () => {
    expect(displayUnitPrice('pending', null)).toBe('Уточняется')
    expect(displayLineTotal('pending', null)).toBe('Уточняется')
    expect(displayUnitPrice('awaiting', null)).toBe('Уточняется')
    expect(displayLineTotal('awaiting', null)).toBe('Уточняется')
    expect(displayUnitPrice('pending', null)).not.toMatch(/\d/)
    expect(displayLineTotal('pending', null)).not.toMatch(/\d/)
  })

  test('names a missing price after matching is finished', () => {
    expect(displayUnitPrice('unavailable', null)).toBe('Нет цены')
    expect(displayLineTotal('unavailable', null)).toBe('Не входит в счёт')
    expect(displayUnitPrice('unavailable', null)).not.toMatch(/\d/)
    expect(displayLineTotal('unavailable', null)).not.toMatch(/\d/)
  })

  test('explains why there is no shipping date', () => {
    expect(displayShippingEta('pending', null)).toBe('Уточняется')
    expect(displayShippingEta('awaiting', null)).toBe('Уточняется')
    expect(displayShippingEta('unavailable', null)).toBe('Не входит в счёт')
    expect(displayShippingEta('matched', '2-3 рабочих дня после оплаты')).toBe(
      '2–3 рабочих дня после оплаты',
    )
  })

  test('replaces the supplier name with a status sentence', () => {
    expect(displaySupplierOffer('matched', 'Отвод ПВХ')).toBe('Отвод ПВХ')
    expect(displaySupplierOffer('pending', null)).toBe(
      'Подбираем товар у поставщиков',
    )
    expect(displaySupplierOffer('unavailable', null)).toBe(
      'Нет предложения: позиция не включена в счёт',
    )
    expect(displaySupplierOffer('awaiting', null)).toBe(
      'Предложение появится после обработки',
    )
  })
})

describe('invoice link', () => {
  test('points to the file in the site root, not to invoice.url from the data', () => {
    expect(invoicePublicUrl(order.invoice.filename)).toBe('/invoice-demo.pdf')
    expect(invoicePublicUrl(order.invoice.filename)).not.toBe(order.invoice.url)
  })
})

describe('rendered item cells in every scenario', () => {
  test.each(SCENARIOS.map((scenario) => scenario.id))(
    '%s: an item without a price never looks free or broken',
    (scenarioId) => {
      const view = buildScenarioView(order, scenarioId)

      for (const item of view.items) {
        const cells = [
          displaySupplierOffer(item.viewStatus, item.supplierName),
          displayUnitPrice(item.viewStatus, item.unitPriceKopecks),
          displayLineTotal(item.viewStatus, item.lineTotalKopecks),
          displayShippingEta(item.viewStatus, item.shippingEta),
          item.statusLabel,
        ]

        for (const cell of cells) {
          expect(cell.trim()).not.toBe('')
          expect(cell).not.toMatch(FORBIDDEN_TEXT)
        }

        if (item.viewStatus !== 'matched') {
          expect(
            displayUnitPrice(item.viewStatus, item.unitPriceKopecks),
          ).not.toMatch(/\d/)
          expect(
            displayLineTotal(item.viewStatus, item.lineTotalKopecks),
          ).not.toMatch(/\d/)
          expect(item.supplierSku).toBeNull()
        }

        if (item.viewStatus === 'unavailable') {
          expect(displayUnitPrice(item.viewStatus, item.unitPriceKopecks)).toBe(
            'Нет цены',
          )
          expect(displayLineTotal(item.viewStatus, item.lineTotalKopecks)).toBe(
            'Не входит в счёт',
          )
        }

        if (item.viewStatus === 'awaiting' || item.viewStatus === 'pending') {
          expect(displayUnitPrice(item.viewStatus, item.unitPriceKopecks)).toBe(
            'Уточняется',
          )
          expect(displayLineTotal(item.viewStatus, item.lineTotalKopecks)).toBe(
            'Уточняется',
          )
        }
      }
    },
  )
})
