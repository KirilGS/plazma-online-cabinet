import { computed, ref } from 'vue'
import {
  buildScenarioView,
  parseScenarioQuery,
  type ScenarioView,
} from '../domain/scenarios'
import type { Order, ScenarioId } from '../domain/types'

function readScenarioFromLocation(): ScenarioId {
  const params = new URLSearchParams(window.location.search)
  return parseScenarioQuery(params.get('scenario'))
}

function writeScenarioToLocation(scenarioId: ScenarioId): void {
  const url = new URL(window.location.href)
  url.searchParams.set('scenario', scenarioId)
  window.history.replaceState({}, '', url)
}

export function useScenario(order: Order) {
  const scenarioId = ref<ScenarioId>(readScenarioFromLocation())
  const view = computed<ScenarioView>(() =>
    buildScenarioView(order, scenarioId.value),
  )

  function setScenario(nextId: ScenarioId): void {
    scenarioId.value = nextId
    writeScenarioToLocation(nextId)
  }

  return {
    scenarioId,
    view,
    setScenario,
  }
}
