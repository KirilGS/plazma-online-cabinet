import type {
  Invoice,
  Order,
  OrderItem,
  OrderItemSourceStatus,
  OrderPaymentStatus,
  Payer,
} from '../domain/types'
import rawOrder from './order.json'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key]
  if (typeof value !== 'string') {
    throw new Error(`Поле ${key} должно быть строкой`)
  }
  return value
}

function readSafeInteger(record: Record<string, unknown>, key: string): number {
  const value = record[key]
  if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
    throw new Error(`Поле ${key} должно быть целым безопасным числом`)
  }
  return value
}

function readBoolean(record: Record<string, unknown>, key: string): boolean {
  const value = record[key]
  if (typeof value !== 'boolean') {
    throw new Error(`Поле ${key} должно быть boolean`)
  }
  return value
}

function readNullableString(
  record: Record<string, unknown>,
  key: string,
): string | null {
  const value = record[key]
  if (value === null) {
    return null
  }
  if (typeof value !== 'string') {
    throw new Error(`Поле ${key} должно быть строкой или null`)
  }
  return value
}

function readNullableInteger(
  record: Record<string, unknown>,
  key: string,
): number | null {
  const value = record[key]
  if (value === null) {
    return null
  }
  if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
    throw new Error(`Поле ${key} должно быть целым безопасным числом или null`)
  }
  return value
}

function parsePaymentStatus(value: string): OrderPaymentStatus {
  if (value === 'unpaid' || value === 'paid') {
    return value
  }
  throw new Error(`Неизвестный paymentStatus: ${value}`)
}

function parseItemStatus(value: string): OrderItemSourceStatus {
  if (value === 'matched' || value === 'pending') {
    return value
  }
  throw new Error(`Неизвестный статус позиции: ${value}`)
}

function parsePayer(value: unknown): Payer {
  if (!isRecord(value)) {
    throw new Error('Поле payer должно быть объектом')
  }

  return {
    name: readString(value, 'name'),
    inn: readString(value, 'inn'),
    kpp: readString(value, 'kpp'),
    address: readString(value, 'address'),
    email: readString(value, 'email'),
    isFictional: readBoolean(value, 'isFictional'),
    note: readString(value, 'note'),
  }
}

// The filename becomes part of the download link, so it must stay a plain file
// name: a value like "/evil.example/x.pdf" would turn the link into another origin.
const INVOICE_FILENAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*\.pdf$/

function parseInvoiceFilename(value: string): string {
  if (!INVOICE_FILENAME_PATTERN.test(value)) {
    throw new Error('Поле filename должно быть именем PDF-файла без пути')
  }
  return value
}

function parseInvoice(value: unknown): Invoice {
  if (!isRecord(value)) {
    throw new Error('Поле invoice должно быть объектом')
  }

  return {
    number: readString(value, 'number'),
    filename: parseInvoiceFilename(readString(value, 'filename')),
    url: readString(value, 'url'),
    isTraining: readBoolean(value, 'isTraining'),
    note: readString(value, 'note'),
  }
}

function parseItem(value: unknown): OrderItem {
  if (!isRecord(value)) {
    throw new Error('Позиция заявки должна быть объектом')
  }

  return {
    id: readSafeInteger(value, 'id'),
    clientName: readString(value, 'clientName'),
    supplierName: readNullableString(value, 'supplierName'),
    supplierSku: readNullableString(value, 'supplierSku'),
    quantity: readSafeInteger(value, 'quantity'),
    unit: readString(value, 'unit'),
    unitPriceKopecks: readNullableInteger(value, 'unitPriceKopecks'),
    lineTotalKopecks: readNullableInteger(value, 'lineTotalKopecks'),
    shippingEta: readNullableString(value, 'shippingEta'),
    status: parseItemStatus(readString(value, 'status')),
  }
}

function assertItemConsistency(item: OrderItem): void {
  if (item.quantity <= 0) {
    throw new Error(`Позиция ${item.id}: количество должно быть больше нуля`)
  }

  if (item.status === 'matched') {
    if (
      item.supplierName === null ||
      item.supplierSku === null ||
      item.unitPriceKopecks === null ||
      item.lineTotalKopecks === null ||
      item.shippingEta === null
    ) {
      throw new Error(`Позиция ${item.id}: у подобранного товара неполное предложение`)
    }
    if (item.unitPriceKopecks * item.quantity !== item.lineTotalKopecks) {
      throw new Error(`Позиция ${item.id}: цена и сумма не согласованы`)
    }
    return
  }

  if (
    item.supplierName !== null ||
    item.supplierSku !== null ||
    item.unitPriceKopecks !== null ||
    item.lineTotalKopecks !== null ||
    item.shippingEta !== null
  ) {
    throw new Error(`Позиция ${item.id}: у позиции без предложения есть цена или срок`)
  }
}

export function parseOrder(value: unknown): Order {
  if (!isRecord(value)) {
    throw new Error('Заявка должна быть объектом')
  }

  const currency = readString(value, 'currency')
  if (currency !== 'RUB') {
    throw new Error(`Неизвестная валюта: ${currency}`)
  }

  if (!Array.isArray(value.items)) {
    throw new Error('Поле items должно быть массивом')
  }

  const order: Order = {
    number: readString(value, 'number'),
    paymentStatus: parsePaymentStatus(readString(value, 'paymentStatus')),
    processedCount: readSafeInteger(value, 'processedCount'),
    totalCount: readSafeInteger(value, 'totalCount'),
    currency,
    totalKopecks: readSafeInteger(value, 'totalKopecks'),
    payer: parsePayer(value.payer),
    invoice: parseInvoice(value.invoice),
    items: value.items.map(parseItem),
    processingNote: readString(value, 'processingNote'),
  }

  for (const item of order.items) {
    assertItemConsistency(item)
  }

  const ids = order.items.map((item) => item.id)
  if (new Set(ids).size !== ids.length) {
    throw new Error('Идентификаторы позиций должны быть уникальными')
  }

  const matchedCount = order.items.filter((item) => item.status === 'matched').length
  if (order.processedCount !== matchedCount) {
    throw new Error('processedCount не совпадает с числом подобранных позиций')
  }
  if (order.totalCount !== order.items.length) {
    throw new Error('totalCount не совпадает с числом позиций')
  }

  const pricedTotal = order.items.reduce(
    (sum, item) => sum + (item.lineTotalKopecks ?? 0),
    0,
  )
  if (order.totalKopecks !== pricedTotal) {
    throw new Error('totalKopecks не совпадает с суммой позиций')
  }

  return order
}

export const order: Order = parseOrder(rawOrder)
