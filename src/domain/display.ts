import { formatMoney, formatShippingEta } from './format'
import type { ItemViewStatus } from './types'

export const PENDING_VALUE_LABEL = 'Уточняется'
export const NO_PRICE_LABEL = 'Нет цены'
export const EXCLUDED_SHIPPING_LABEL = 'Не входит в счёт'

function displayMissingItemValue(
  status: ItemViewStatus,
  excludedLabel: string,
): string {
  return status === 'unavailable' ? excludedLabel : PENDING_VALUE_LABEL
}

export function displayUnitPrice(
  status: ItemViewStatus,
  value: number | null,
): string {
  return value === null
    ? displayMissingItemValue(status, NO_PRICE_LABEL)
    : formatMoney(value)
}

export function displayLineTotal(
  status: ItemViewStatus,
  value: number | null,
): string {
  return value === null
    ? displayMissingItemValue(status, EXCLUDED_SHIPPING_LABEL)
    : formatMoney(value)
}

export function displayShippingEta(
  status: ItemViewStatus,
  value: string | null,
): string {
  if (status === 'unavailable') {
    return EXCLUDED_SHIPPING_LABEL
  }
  return value === null ? PENDING_VALUE_LABEL : formatShippingEta(value)
}

export function displaySupplierOffer(
  status: ItemViewStatus,
  supplierName: string | null,
): string {
  if (status === 'matched' && supplierName) {
    return supplierName
  }
  if (status === 'pending') {
    return 'Подбираем товар у поставщиков'
  }
  if (status === 'unavailable') {
    return 'Нет предложения: позиция не включена в счёт'
  }
  return 'Предложение появится после обработки'
}

export function invoicePublicUrl(filename: string): string {
  return `${import.meta.env.BASE_URL}${filename}`
}
