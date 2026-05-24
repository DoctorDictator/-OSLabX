export type ScenarioModuleType =
  | 'scheduling'
  | 'bankers'
  | 'paging'
  | 'disk'
  | 'memory'

export interface SavedScenario<Input = unknown> {
  id: string
  title: string
  moduleType: ScenarioModuleType
  algorithm: string
  input: Input
  createdAt: string
  updatedAt: string
}

const STORAGE_KEY = 'oslabx.savedScenarios.v1'

export function listSavedScenarios(): SavedScenario[] {
  if (!isStorageAvailable()) {
    return []
  }

  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY)

    if (!storedValue) {
      return []
    }

    const parsedValue = JSON.parse(storedValue)
    return Array.isArray(parsedValue) ? parsedValue.filter(isSavedScenario) : []
  } catch {
    return []
  }
}

export function saveScenario<Input>(
  scenario: Omit<SavedScenario<Input>, 'id' | 'createdAt' | 'updatedAt'> & {
    id?: string
  },
): SavedScenario<Input> {
  const existingScenarios = listSavedScenarios()
  const now = new Date().toISOString()
  const existingScenario = scenario.id
    ? existingScenarios.find((item) => item.id === scenario.id)
    : undefined
  const savedScenario: SavedScenario<Input> = {
    id: scenario.id ?? createScenarioId(),
    title: scenario.title.trim() || 'Untitled scenario',
    moduleType: scenario.moduleType,
    algorithm: scenario.algorithm,
    input: scenario.input,
    createdAt: existingScenario?.createdAt ?? now,
    updatedAt: now,
  }
  const nextScenarios = [
    savedScenario,
    ...existingScenarios.filter((item) => item.id !== savedScenario.id),
  ]

  writeSavedScenarios(nextScenarios)

  return savedScenario
}

export function deleteScenario(scenarioId: string): void {
  writeSavedScenarios(
    listSavedScenarios().filter((scenario) => scenario.id !== scenarioId),
  )
}

function writeSavedScenarios(scenarios: readonly SavedScenario[]): void {
  if (!isStorageAvailable()) {
    return
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios))
}

function isSavedScenario(value: unknown): value is SavedScenario {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Partial<SavedScenario>

  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.moduleType === 'string' &&
    typeof candidate.algorithm === 'string' &&
    typeof candidate.createdAt === 'string' &&
    typeof candidate.updatedAt === 'string' &&
    candidate.input !== undefined
  )
}

function isStorageAvailable(): boolean {
  return typeof window !== 'undefined' && Boolean(window.localStorage)
}

function createScenarioId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `scenario-${Date.now()}-${Math.random().toString(36).slice(2)}`
}
