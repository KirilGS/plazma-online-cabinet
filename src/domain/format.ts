const MONEY_FORMATTER = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
})

export function formatMoney(kopecks: number): string {
  if (!Number.isInteger(kopecks)) {
    throw new Error('Сумма должна быть целым числом копеек')
  }

  return MONEY_FORMATTER.format(kopecks / 100)
}

export function pluralizePositions(count: number): string {
  const abs = Math.abs(count)
  const mod10 = abs % 10
  const mod100 = abs % 100

  if (mod100 >= 11 && mod100 <= 14) {
    return 'позиций'
  }
  if (mod10 === 1) {
    return 'позиция'
  }
  if (mod10 >= 2 && mod10 <= 4) {
    return 'позиции'
  }
  return 'позиций'
}

export function formatPositionCount(count: number): string {
  return `${count} ${pluralizePositions(count)}`
}

export function formatMatchedPositionsCaption(
  matchedCount: number,
  totalCount: number,
): string {
  if (pluralizePositions(matchedCount) === 'позиция') {
    return `по ${matchedCount} подобранной позиции из ${totalCount}`
  }
  return `по ${matchedCount} подобранным позициям из ${totalCount}`
}

export function formatShippingEta(eta: string): string {
  return eta.replace(/(\d)-(\d)/g, '$1–$2')
}
