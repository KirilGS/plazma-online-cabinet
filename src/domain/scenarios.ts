import { formatMoney } from './format'
import { isReadyToShipAllowed } from './statuses'
import { countMatchedItems, sumPricedItemsKopecks } from './totals'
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
    label: 'Предложение готово · ожидает оплаты',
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
  unavailable: 'Нет предложения',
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

function buildAnswers(
  scenario: ScenarioDefinition,
  order: Order,
  amountKopecks: number,
): ScenarioAnswers {
  const pendingItem = order.items.find((item) => item.status === 'pending')
  const pendingName = pendingItem?.clientName ?? 'позиция 10'
  const formattedTotal = formatMoney(amountKopecks)

  switch (scenario.id) {
    case 'received':
      return {
        done: 'Пока нет пройденных этапов',
        now: `Заявка №${order.number} получена и ожидает обработки менеджером`,
        next: 'Менеджер примет заявку и начнёт подбор товаров поставщиков',
        action: 'Нет. Мы сообщим, когда появится предложение',
      }
    case 'matching':
      return {
        done: 'Заявка получена, принята в работу',
        now: `Подобрано ${order.processedCount} из ${order.totalCount} позиций. Позиция 10 «${pendingName}» ещё подбирается. Выставлен предварительный счёт на ${formattedTotal}`,
        next: 'Завершим подбор позиции 10 и обновим предложение и счёт',
        action:
          'Сейчас не требуется. Можно заранее ознакомиться со счётом; итог может измениться',
      }
    case 'offer_ready':
      return {
        done: 'Получена, принята, подбор завершён',
        now: 'Предложение готово, счёт выставлен',
        next: 'После оплаты заказ передаётся в отгрузку',
        action: 'Да — оплатить счёт',
      }
    case 'paid':
      return {
        done: 'Получена, принята, подбор завершён, оплата получена',
        now: 'Оплата получена, заказ готовится к передаче в отгрузку',
        next: 'Передача в отгрузку, сроки — по позициям',
        action: 'Нет',
      }
    case 'ready_to_ship':
      return {
        done: 'Получена, принята, подбор завершён, оплата получена, передано в отгрузку',
        now: 'Заказ комплектуется',
        next: 'Отгрузка: часть позиций через 2–3, часть через 5–7 рабочих дней после оплаты',
        action: 'Нет',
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
      caption: 'Предварительный счёт по 9 из 10 позиций',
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
      caption: 'по 9 из 10 подобранных позиций',
      explanation:
        'Позиция 10 ещё подбирается и не включена в сумму. Итоговая стоимость может измениться после завершения подбора.',
    }
  }

  return {
    amountKopecks,
    preliminary: false,
    title: `Итого: ${formatMoney(amountKopecks)}`,
    caption: '9 позиций; позиция 10 не включена в предложение',
    explanation:
      'Позиция 10 не включена в предложение и в счёт. Итог совпадает с учебным счётом.',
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
    scenario.id === 'received' ? 0 : countMatchedItems(order.items)

  return {
    id: scenario.id,
    label: scenario.label,
    processing: scenario.processing,
    payment: scenario.payment,
    items,
    matchedCount,
    totalCount: order.totalCount,
    invoice: buildInvoiceView(scenario, order, amountKopecks),
    totals: buildTotalsView(scenario, amountKopecks),
    answers: buildAnswers(scenario, order, amountKopecks),
    buyerActionRequired: scenario.id === 'offer_ready',
  }
}
