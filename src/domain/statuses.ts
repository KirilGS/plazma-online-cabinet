import type { PaymentStatus, ProcessingStatus, ScenarioId } from './types'

export type TrackerStepId =
  | 'received'
  | 'in_progress'
  | 'matching'
  | 'offer_ready'
  | 'shipping'

export type TrackerStepState = 'done' | 'current' | 'upcoming'

export type PaymentTone = 'none' | 'wait' | 'done'

export interface TrackerStep {
  id: TrackerStepId
  label: string
}

export const PROCESSING_STATUS_LABELS: Record<ProcessingStatus, string> = {
  received: 'Заявка получена',
  in_progress: 'Принята в работу',
  matching: 'Идёт подбор товаров',
  offer_ready: 'Предложение и счёт готовы',
  ready_to_ship: 'Готовится к отгрузке',
  shipped: 'Отгружено',
  cancelled: 'Заявка отменена',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  not_issued: 'Счёт ещё не выставлен',
  awaiting_payment: 'Ожидает оплаты',
  paid: 'Оплачено',
}

export const TRACKER_STEPS: readonly TrackerStep[] = [
  { id: 'received', label: 'Заявка получена' },
  { id: 'in_progress', label: 'Принята в работу' },
  { id: 'matching', label: 'Подбор товаров' },
  { id: 'offer_ready', label: 'Предложение и счёт' },
  { id: 'shipping', label: 'Отгрузка' },
]

const PROCESSING_STEP_INDEX: Record<ProcessingStatus, number> = {
  received: 0,
  in_progress: 1,
  matching: 2,
  offer_ready: 3,
  ready_to_ship: 4,
  shipped: 4,
  cancelled: -1,
}

function currentTrackerIndex(
  processing: ProcessingStatus,
  payment: PaymentStatus,
): number {
  // After payment the invoice step is done and shipping becomes current.
  if (processing === 'offer_ready' && payment === 'paid') {
    return 4
  }
  return PROCESSING_STEP_INDEX[processing]
}

export function getTrackerStepState(
  processing: ProcessingStatus,
  stepId: TrackerStepId,
  payment: PaymentStatus = 'not_issued',
): TrackerStepState {
  const stepIndex = TRACKER_STEPS.findIndex((step) => step.id === stepId)
  if (stepIndex < 0) {
    return 'upcoming'
  }

  const currentIndex = currentTrackerIndex(processing, payment)
  if (currentIndex < 0) {
    return 'upcoming'
  }
  if (stepIndex < currentIndex) {
    return 'done'
  }
  if (stepIndex === currentIndex) {
    return 'current'
  }
  return 'upcoming'
}

export function getTrackerStepCaption(
  processing: ProcessingStatus,
  payment: PaymentStatus,
  stepId: TrackerStepId,
  state: TrackerStepState,
): string {
  if (state === 'done') {
    return 'Пройдено'
  }
  if (state === 'upcoming') {
    return 'Дальше'
  }
  if (stepId === 'shipping' && processing === 'offer_ready' && payment === 'paid') {
    return 'Передаём'
  }
  if (stepId === 'shipping' && processing === 'ready_to_ship') {
    return 'Комплектуется'
  }
  return 'Сейчас'
}

export function isReadyToShipAllowed(payment: PaymentStatus): boolean {
  return payment === 'paid'
}

export function paymentLabelForScenario(scenarioId: ScenarioId): string {
  if (scenarioId === 'matching') {
    return 'Предварительный счёт · оплачивать пока не нужно'
  }
  if (scenarioId === 'received') {
    return PAYMENT_STATUS_LABELS.not_issued
  }
  if (scenarioId === 'offer_ready') {
    return PAYMENT_STATUS_LABELS.awaiting_payment
  }
  return PAYMENT_STATUS_LABELS.paid
}

export function paymentToneForScenario(scenarioId: ScenarioId): PaymentTone {
  if (scenarioId === 'offer_ready') {
    return 'wait'
  }
  if (scenarioId === 'paid' || scenarioId === 'ready_to_ship') {
    return 'done'
  }
  return 'none'
}

export function statusTitleForScenario(scenarioId: ScenarioId): string {
  if (scenarioId === 'paid') {
    return 'Оплата получена · передаём заказ на отгрузку'
  }
  if (scenarioId === 'ready_to_ship') {
    return 'Заказ комплектуется'
  }
  if (scenarioId === 'received') {
    return PROCESSING_STATUS_LABELS.received
  }
  if (scenarioId === 'matching') {
    return PROCESSING_STATUS_LABELS.matching
  }
  return PROCESSING_STATUS_LABELS.offer_ready
}
