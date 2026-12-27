import { afterEach, describe, expect, test, vi } from 'vitest'
import { order } from '../data/loadOrder'
import { useScenario } from './useScenario'

// The composable only needs the address bar, so a minimal stand-in for
// window is enough and the suite keeps running without a DOM environment.
function openPage(search: string) {
  const replaceState = vi.fn()
  vi.stubGlobal('window', {
    location: { search, href: `https://cabinet.example/${search}` },
    history: { replaceState },
  })
  return replaceState
}

function lastWrittenUrl(replaceState: ReturnType<typeof vi.fn>): URL {
  const call = replaceState.mock.calls.at(-1)
  return new URL(String(call?.[2]))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useScenario', () => {
  test('opens the scenario named in the address', () => {
    openPage('?scenario=paid')
    const { scenarioId, view } = useScenario(order)

    expect(scenarioId.value).toBe('paid')
    expect(view.value.payment).toBe('paid')
  })

  test.each(['', '?scenario=', '?scenario=foo', '?other=1'])(
    'falls back to matching for %j',
    (search) => {
      openPage(search)
      expect(useScenario(order).scenarioId.value).toBe('matching')
    },
  )

  test('does not touch the address until the scenario is switched', () => {
    const replaceState = openPage('?scenario=foo')
    useScenario(order)

    expect(replaceState).not.toHaveBeenCalled()
  })

  test('switching rebuilds the view and keeps a shareable link', () => {
    const replaceState = openPage('?scenario=received&utm=demo')
    const { scenarioId, view, setScenario } = useScenario(order)

    expect(view.value.invoice.available).toBe(false)

    setScenario('offer_ready')

    expect(scenarioId.value).toBe('offer_ready')
    expect(view.value.invoice.available).toBe(true)
    expect(replaceState).toHaveBeenCalledTimes(1)

    const url = lastWrittenUrl(replaceState)
    expect(url.origin).toBe('https://cabinet.example')
    expect(url.searchParams.get('scenario')).toBe('offer_ready')
    expect(url.searchParams.get('utm')).toBe('demo')
  })
})
