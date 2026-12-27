import { describe, expect, test } from 'vitest'
import { order, parseOrder } from './loadOrder'

type RawOrder = Record<string, unknown>
type RawItem = Record<string, unknown>

function withChange(mutate: (value: RawOrder) => void): RawOrder {
  const copy = structuredClone(order) as unknown as RawOrder
  mutate(copy)
  return copy
}

function changeItem(index: number, patch: RawItem): RawOrder {
  return withChange((value) => {
    const items = value.items as RawItem[]
    items[index] = { ...items[index], ...patch }
  })
}

function changeNested(key: 'payer' | 'invoice', patch: RawItem): RawOrder {
  return withChange((value) => {
    value[key] = { ...(value[key] as RawItem), ...patch }
  })
}

describe('parseOrder', () => {
  test('accepts the training order unchanged', () => {
    expect(parseOrder(structuredClone(order))).toEqual(order)
  })

  test.each<[string, unknown, RegExp]>([
    ['a non-object payload', null, /объектом/],
    [
      'an unknown currency',
      withChange((value) => {
        value.currency = 'USD'
      }),
      /валюта/,
    ],
    [
      'an unknown payment status',
      withChange((value) => {
        value.paymentStatus = 'refunded'
      }),
      /paymentStatus/,
    ],
    [
      'items that are not an array',
      withChange((value) => {
        value.items = {}
      }),
      /массивом/,
    ],
    [
      'processedCount that disagrees with matched items',
      withChange((value) => {
        value.processedCount = 10
      }),
      /processedCount/,
    ],
    [
      'totalCount that disagrees with the item list',
      withChange((value) => {
        value.totalCount = 11
      }),
      /totalCount/,
    ],
    [
      'totalKopecks that disagrees with line totals',
      withChange((value) => {
        value.totalKopecks = 13178601
      }),
      /totalKopecks/,
    ],
    ['a zero quantity', changeItem(0, { quantity: 0 }), /больше нуля/],
    ['an unknown item status', changeItem(0, { status: 'lost' }), /статус позиции/],
    [
      'a matched item without a price',
      changeItem(0, { unitPriceKopecks: null }),
      /неполное предложение/,
    ],
    [
      'a line total that is not price times quantity',
      changeItem(0, { lineTotalKopecks: 1 }),
      /не согласованы/,
    ],
    [
      'a price stored as a string',
      changeItem(0, { unitPriceKopecks: '203800' }),
      /целым безопасным числом/,
    ],
    ['an INN stored as a number', changeNested('payer', { inn: 0 }), /inn/],
  ])('rejects %s', (_name, payload, message) => {
    expect(() => parseOrder(payload)).toThrow(message)
  })

  test.each([
    '/evil.example/invoice.pdf',
    '../invoice-demo.pdf',
    'https://evil.example/invoice.pdf',
    'invoice-demo.exe',
    '',
  ])('rejects invoice filename %j that could leave the site root', (filename) => {
    expect(() => parseOrder(changeNested('invoice', { filename }))).toThrow(
      /без пути/,
    )
  })
})
