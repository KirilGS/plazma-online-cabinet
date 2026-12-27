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

function readNumber(record: Record<string, unknown>, key: string): number {
  const value = record[key]
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Поле ${key} должно быть числом`)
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

function readNullableNumber(
  record: Record<string, unknown>,
  key: string,
): number | null {
  const value = record[key]
  if (value === null) {
    return null
  }
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Поле ${key} должно быть числом или null`)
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

function parseInvoice(value: unknown): Invoice {
  if (!isRecord(value)) {
    throw new Error('Поле invoice должно быть объектом')
  }

  return {
    number: readString(value, 'number'),
    filename: readString(value, 'filename'),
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
    id: readNumber(value, 'id'),
    clientName: readString(value, 'clientName'),
    supplierName: readNullableString(value, 'supplierName'),
    supplierSku: readNullableString(value, 'supplierSku'),
    quantity: readNumber(value, 'quantity'),
    unit: readString(value, 'unit'),
    unitPriceKopecks: readNullableNumber(value, 'unitPriceKopecks'),
    lineTotalKopecks: readNullableNumber(value, 'lineTotalKopecks'),
    shippingEta: readNullableString(value, 'shippingEta'),
    status: parseItemStatus(readString(value, 'status')),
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

  return {
    number: readString(value, 'number'),
    paymentStatus: parsePaymentStatus(readString(value, 'paymentStatus')),
    processedCount: readNumber(value, 'processedCount'),
    totalCount: readNumber(value, 'totalCount'),
    currency,
    totalKopecks: readNumber(value, 'totalKopecks'),
    payer: parsePayer(value.payer),
    invoice: parseInvoice(value.invoice),
    items: value.items.map(parseItem),
    processingNote: readString(value, 'processingNote'),
  }
}

export const order: Order = parseOrder(rawOrder)
