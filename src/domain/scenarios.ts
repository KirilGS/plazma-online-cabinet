import {
  formatMatchedPositionsCaption,
  formatMoney,
  formatShippingEta,
} from './format'
import {
  isReadyToShipAllowed,
  paymentLabelForScenario,
  paymentToneForScenario,
  statusTitleForScenario,
  type PaymentTone,
} from './statuses'
import { groupItemsByShippingEta, sumPricedItemsKopecks } from './totals'
import type {
  ItemViewStatus,
  Order,
  OrderItem,
  PaymentStatus,
  ProcessingStatus,
  ScenarioId,
} from './types'

export interface ScenarioAnswers {
  done: string
  now: string
  next: string
  action: string
}

export interface ScenarioInvoiceView {
  available: boolean
  preliminary: boolean
  number: string | null
  amountKopecks: number | null
  caption: string
  note: string
}

export interface ScenarioTotalsView {
  amountKopecks: number | null
  preliminary: boolean
  title: string
  caption: string
  explanation: string
}

export interface ItemView {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  viewStatus: ItemViewStatus
  statusLabel: string
}

export interface ScenarioDefinition {
  id: ScenarioId
  queryValue: ScenarioId
  label: string
  processing: ProcessingStatus
  payment: PaymentStatus
}

export interface ScenarioView {
  id: ScenarioId
  label: string
  processing: ProcessingStatus
  payment: PaymentStatus
  paymentLabel: string
  paymentTone: PaymentTone
  statusTitle: string
  items: ItemView[]
  matchedCount: number
  totalCount: number
  invoice: ScenarioInvoiceView
  totals: ScenarioTotalsView
  answers: ScenarioAnswers
  buyerActionRequired: boolean
}

export const DEFAULT_SCENARIO_ID: ScenarioId = 'matching'

export const SCENARIOS: readonly ScenarioDefinition[] = [
  {
    id: 'received',
    queryValue: 'received',
    label: 'Заявка получена',
    processing: 'received',
    payment: 'not_issued',
  },
  {
    id: 'matching',
    queryValue: 'matching',
    label: 'Подбор 9 из 10',
    processing: 'matching',
    payment: 'awaiting_payment',
  },
  {
    id: 'offer_ready',
    queryValue: 'offer_ready',
    label: 'Предложение готово, ожидает оплаты',
    processing: 'offer_ready',
    payment: 'awaiting_payment',
  },
  {
    id: 'paid',
    queryValue: 'paid',
    label: 'Оплачено',
    processing: 'offer_ready',
    payment: 'paid',
  },
  {
    id: 'ready_to_ship',
    queryValue: 'ready_to_ship',
    label: 'Готовится к отгрузке',
    processing: 'ready_to_ship',
    payment: 'paid',
  },
]

const ITEM_STATUS_LABELS: Record<ItemViewStatus, string> = {
  awaiting: 'Ожидает обработки',
  pending: 'Подбираем у поставщиков',
  matched: 'Подобрано',
  unavailable: 'Не включена в счёт',
}

export function parseScenarioQuery(
  value: string | null | undefined,
): ScenarioId {
  if (
    value === 'received' ||
    value === 'matching' ||
    value === 'offer_ready' ||
    value === 'paid' ||
    value === 'ready_to_ship'
  ) {
    return value
  }

  return DEFAULT_SCENARIO_ID
}

export function getScenarioDefinition(id: ScenarioId): ScenarioDefinition {
  const scenario = SCENARIOS.find((item) => item.id === id)
  if (!scenario) {
    throw new Error(`Неизвестный сценарий: ${id}`)
  }
  return scenario
}

function cloneItem(item: OrderItem): OrderItem {
  return { ...item }
}

function toItemView(item: OrderItem, viewStatus: ItemViewStatus): ItemView {
  const hideOffer = viewStatus === 'awaiting' || viewStatus === 'unavailable'
  const hidePendingOffer = viewStatus === 'pending'

  return {
    id: item.id,
    clientName: item.clientName,
    supplierName: hideOffer || hidePendingOffer ? null : item.supplierName,
    supplierSku: hideOffer || hidePendingOffer ? null : item.supplierSku,
    quantity: item.quantity,
    unit: item.unit,
    unitPriceKopecks:
      hideOffer || hidePendingOffer ? null : item.unitPriceKopecks,
    lineTotalKopecks:
      hideOffer || hidePendingOffer ? null : item.lineTotalKopecks,
    shippingEta: hideOffer || hidePendingOffer ? null : item.shippingEta,
    viewStatus,
    statusLabel: ITEM_STATUS_LABELS[viewStatus],
  }
}

function viewStatusForScenario(
  scenarioId: ScenarioId,
  item: OrderItem,
): ItemViewStatus {
  if (scenarioId === 'received') {
    return 'awaiting'
  }

  if (scenarioId === 'matching') {
    return item.status === 'matched' ? 'matched' : 'pending'
  }

  return item.status === 'matched' ? 'matched' : 'unavailable'
}

function pendingItemFromOrder(order: Order): OrderItem | undefined {
  return order.items.find((item) => item.status === 'pending')
}

function shippingNextFromItems(items: ItemView[]): string {
  const etas = groupItemsByShippingEta(items).groups.map((group) =>
    formatShippingEta(group.shippingEta),
  )

  if (etas.length === 0) {
    return 'Отгрузка по срокам подобранных позиций'
  }
  if (etas.length === 1) {
    return `Отгрузка: ${etas[0]}`
  }

  const [firstEta, secondEta, ...restEtas] = etas
  const extra = restEtas.length > 0 ? `, ${restEtas.join(', ')}` : ''
  return `Отгрузка: часть позиций — ${firstEta}, часть — ${secondEta}${extra}`
}

function buildAnswers(
  scenario: ScenarioDefinition,
  order: Order,
  amountKopecks: number,
  matchedCount: number,
  items: ItemView[],
): ScenarioAnswers {
  const pendingItem = pendingItemFromOrder(order)
  const pendingLabel = pendingItem
    ? `Позиция ${pendingItem.id} «${pendingItem.clientName}»`
    : 'Неподобранная позиция'
  const formattedTotal = formatMoney(amountKopecks)

  switch (scenario.id) {
    case 'received':
      return {
        done: 'Пока нет пройденных этапов',
        now: `Заявка №${order.number} получена и ожидает обработки менеджером`,
        next: 'Менеджер примет заявку и начнёт подбор товаров поставщиков',
        action: 'Действий не требуется. Мы сообщим, когда появится предложение',
      }
    case 'matching':
      return {
        done: 'Заявка получена, принята в работу',
        now: `Подобрано ${matchedCount} из ${order.items.length} позиций. ${pendingLabel} ещё подбирается. Выставлен предварительный счёт на ${formattedTotal}`,
        next: pendingItem
          ? `Завершим подбор позиции ${pendingItem.id} и обновим предложение и счёт`
          : 'Завершим подбор и обновим предложение и счёт',
        action:
          'Оплачивать пока не нужно. Можно заранее открыть предварительный счёт; итог может измениться',
      }
    case 'offer_ready':
      return {
        done: 'Получена, принята, подбор завершён',
        now: 'Предложение готово, счёт выставлен',
        next: 'После оплаты заказ передаётся в отгрузку',
        action: 'Оплатить счёт',
      }
    case 'paid':
      return {
        done: 'Получена, принята, подбор завершён, оплата получена',
        now: 'Оплата получена · передаём заказ на отгрузку',
        next: 'Передача в отгрузку, сроки — по позициям',
        action: 'Действий не требуется: оплата получена',
      }
    case 'ready_to_ship':
      return {
        done: 'Получена, принята, подбор завершён, оплата получена, передано в отгрузку',
        now: 'Заказ комплектуется',
        next: shippingNextFromItems(items),
        action: 'Действий не требуется: заказ готовится к отгрузке',
      }
  }
}

function buildInvoiceView(
  scenario: ScenarioDefinition,
  order: Order,
  amountKopecks: number,
): ScenarioInvoiceView {
  if (scenario.id === 'received') {
    return {
      available: false,
      preliminary: false,
      number: null,
      amountKopecks: null,
      caption: 'Счёт появится после подбора товаров',
      note: order.invoice.note,
    }
  }

  if (scenario.id === 'matching') {
    return {
      available: true,
      preliminary: true,
      number: order.invoice.number,
      amountKopecks,
      caption: 'Предварительный счёт по подобранным позициям. Оплачивать пока не нужно',
      note: order.invoice.note,
    }
  }

  return {
    available: true,
    preliminary: false,
    number: order.invoice.number,
    amountKopecks,
    caption: 'Счёт соответствует составу предложения',
    note: order.invoice.note,
  }
}

function buildTotalsView(
  scenario: ScenarioDefinition,
  amountKopecks: number,
  matchedCount: number,
  totalCount: number,
): ScenarioTotalsView {
  if (scenario.id === 'received') {
    return {
      amountKopecks: null,
      preliminary: false,
      title: 'Сумма будет рассчитана после подбора',
      caption: 'Цены появятся после обработки позиций',
      explanation: 'Пока заявка не обработана, сумму к оплате показать нельзя.',
    }
  }

  if (scenario.id === 'matching') {
    return {
      amountKopecks,
      preliminary: true,
      title: `Предварительный итог: ${formatMoney(amountKopecks)}`,
      caption: formatMatchedPositionsCaption(matchedCount, totalCount),
      explanation:
        'Неподобранная позиция ещё не включена в сумму. Итоговая стоимость может измениться после завершения подбора.',
    }
  }

  return {
    amountKopecks,
    preliminary: false,
    title: `Итого: ${formatMoney(amountKopecks)}`,
    caption: `${matchedCount} в счёте, ${totalCount - matchedCount} не включена`,
    explanation:
      'Подбор по заявке завершён. Позиция не включена в счёт и в итог. Сумма совпадает с учебным счётом.',
  }
}

export function buildScenarioView(
  order: Order,
  scenarioId: ScenarioId,
): ScenarioView {
  const scenario = getScenarioDefinition(scenarioId)

  if (
    scenario.processing === 'ready_to_ship' &&
    !isReadyToShipAllowed(scenario.payment)
  ) {
    throw new Error('Статус «Готовится к отгрузке» допустим только после оплаты')
  }

  const sourceItems = order.items.map(cloneItem)
  const items = sourceItems.map((item) =>
    toItemView(item, viewStatusForScenario(scenario.id, item)),
  )
  const amountKopecks = sumPricedItemsKopecks(order.items)
  const matchedCount =
    scenario.id === 'received'
      ? 0
      : items.filter((item) => item.viewStatus === 'matched').length
  const totalCount = order.items.length

  return {
    id: scenario.id,
    label: scenario.label,
    processing: scenario.processing,
    payment: scenario.payment,
    paymentLabel: paymentLabelForScenario(scenario.id),
    paymentTone: paymentToneForScenario(scenario.id),
    statusTitle: statusTitleForScenario(scenario.id),
    items,
    matchedCount,
    totalCount,
    invoice: buildInvoiceView(scenario, order, amountKopecks),
    totals: buildTotalsView(scenario, amountKopecks, matchedCount, totalCount),
    answers: buildAnswers(scenario, order, amountKopecks, matchedCount, items),
    buyerActionRequired: scenario.id === 'offer_ready',
  }
}
