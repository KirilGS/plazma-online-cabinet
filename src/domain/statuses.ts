import type { PaymentStatus, ProcessingStatus } from './types'

export type TrackerStepId =
  | 'received'
  | 'in_progress'
  | 'matching'
  | 'offer_ready'
  | 'shipping'

export type TrackerStepState = 'done' | 'current' | 'upcoming'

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

export function getTrackerStepState(
  processing: ProcessingStatus,
  stepId: TrackerStepId,
): TrackerStepState {
  const currentIndex = PROCESSING_STEP_INDEX[processing]
  const stepIndex = TRACKER_STEPS.findIndex((step) => step.id === stepId)

  if (currentIndex < 0 || stepIndex < 0) {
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

export function isReadyToShipAllowed(payment: PaymentStatus): boolean {
  return payment === 'paid'
}
