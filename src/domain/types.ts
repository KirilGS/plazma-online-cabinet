export type OrderPaymentStatus = 'unpaid' | 'paid'

export type OrderItemSourceStatus = 'matched' | 'pending'

export type ItemViewStatus = 'awaiting' | 'pending' | 'matched' | 'unavailable'

export type ProcessingStatus =
  | 'received'
  | 'in_progress'
  | 'matching'
  | 'offer_ready'
  | 'ready_to_ship'
  | 'shipped'
  | 'cancelled'

export type PaymentStatus = 'not_issued' | 'awaiting_payment' | 'paid'

export type ScenarioId =
  | 'received'
  | 'matching'
  | 'offer_ready'
  | 'paid'
  | 'ready_to_ship'

export interface Payer {
  name: string
  inn: string
  kpp: string
  address: string
  email: string
  isFictional: boolean
  note: string
}

export interface Invoice {
  number: string
  filename: string
  url: string
  isTraining: boolean
  note: string
}

export interface OrderItem {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: OrderItemSourceStatus
}

export interface Order {
  number: string
  paymentStatus: OrderPaymentStatus
  processedCount: number
  totalCount: number
  currency: 'RUB'
  totalKopecks: number
  payer: Payer
  invoice: Invoice
  items: OrderItem[]
  processingNote: string
}
