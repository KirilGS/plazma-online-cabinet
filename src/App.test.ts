/** @vitest-environment happy-dom */
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, test } from 'vitest'
import App from './App.vue'
import { order } from './data/loadOrder'
import { invoicePublicUrl } from './domain/display'

const wrappers: VueWrapper[] = []

function mountApp(search: string): VueWrapper {
  window.history.replaceState({}, '', `/${search}`)
  const wrapper = mount(App)
  wrappers.push(wrapper)
  return wrapper
}

function pdfLinks(wrapper: VueWrapper) {
  const href = invoicePublicUrl(order.invoice.filename)
  return wrapper.findAll('a').filter((link) => link.attributes('href') === href)
}

afterEach(() => {
  while (wrappers.length > 0) {
    wrappers.pop()?.unmount()
  }
})

describe('rendered order page', () => {
  test('invoice download points to the public PDF, and received has no button', () => {
    const ready = mountApp('?scenario=offer_ready')
    const readyLinks = pdfLinks(ready)

    expect(readyLinks.length).toBeGreaterThan(0)
    expect(
      readyLinks.some((link) => link.attributes('download') !== undefined),
    ).toBe(true)
    expect(invoicePublicUrl(order.invoice.filename)).toBe('/invoice-demo.pdf')

    const received = mountApp('?scenario=received')
    expect(pdfLinks(received)).toHaveLength(0)
    expect(received.text()).not.toContain('Скачать учебный счёт (PDF)')
  })

  test('shows the original name of every item', () => {
    const wrapper = mountApp('?scenario=matching')

    for (const item of order.items) {
      expect(wrapper.text()).toContain(item.clientName)
    }
  })

  test('header hides the PDF button until the invoice is issued', () => {
    const received = mountApp('?scenario=received')
    const header = received.get('header')

    expect(
      pdfLinks(received).every(
        (link) => !header.element.contains(link.element),
      ),
    ).toBe(true)
    expect(header.text()).not.toContain('Скачать учебный счёт (PDF)')
    expect(header.text()).not.toContain('Скачать счёт для оплаты (PDF)')
    expect(header.text()).toContain('Счёт появится после подбора товаров')

    const matching = mountApp('?scenario=matching')
    const matchingHeader = matching.get('header')
    expect(matchingHeader.text()).toContain('Оплата: Пока не нужно')
    expect(matchingHeader.text()).not.toContain(
      'Предварительный счёт · оплачивать пока не нужно',
    )
    expect(matchingHeader.text()).toContain('Скачать учебный счёт (PDF)')
    expect(
      pdfLinks(matching).some((link) =>
        matchingHeader.element.contains(link.element),
      ),
    ).toBe(true)

    const ready = mountApp('?scenario=offer_ready')
    const readyHeader = ready.get('header')
    expect(readyHeader.text()).toContain('Скачать счёт для оплаты (PDF)')
    expect(readyHeader.text()).toContain('Перейти к счёту')
    expect(ready.get('#payment-invoice').text()).toContain('Оплата и счёт')
  })

  test('later scenarios keep item 10 out of the invoice without claiming a refusal', () => {
    const wrapper = mountApp('?scenario=offer_ready')

    expect(wrapper.text()).toContain('Не включена в счёт')
    expect(wrapper.text()).toContain('Позиция не включена в счёт')
    expect(wrapper.text()).toContain(
      'Подбор по заявке завершён. Эта позиция не входит в счёт и в итог.',
    )
    expect(wrapper.text()).not.toContain('Нет предложения')
    expect(wrapper.text()).toContain('9 в счёте, 1 не включена')
  })
})
