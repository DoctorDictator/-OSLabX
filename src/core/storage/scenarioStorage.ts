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
const SAMPLES_KEY = 'oslabx.samplesInitialized.v1'

const sampleScenarios: Array<Omit<SavedScenario, 'id' | 'createdAt' | 'updatedAt'>> = [
  {
    title: 'FCFS Sample (4 processes)',
    moduleType: 'scheduling',
    algorithm: 'fcfs',
    input: {
      processes: [
        { id: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
        { id: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
        { id: 'P3', arrivalTime: 2, burstTime: 1, priority: 3 },
        { id: 'P4', arrivalTime: 6, burstTime: 2, priority: 2 },
      ],
      timeQuantum: 2,
    },
  },
  {
    title: 'Banker\'s Safe State',
    moduleType: 'bankers',
    algorithm: 'safety',
    input: {
      processIds: ['P0', 'P1', 'P2', 'P3', 'P4'],
      resourceIds: ['A', 'B', 'C'],
      allocation: [
        [0, 1, 0],
        [2, 0, 0],
        [3, 0, 2],
        [2, 1, 1],
        [0, 0, 2],
      ],
      maximum: [
        [7, 5, 3],
        [3, 2, 2],
        [9, 0, 2],
        [2, 2, 2],
        [4, 3, 3],
      ],
      available: [3, 3, 2],
    },
  },
  {
    title: 'FIFO Sample (3 frames)',
    moduleType: 'paging',
    algorithm: 'fifo',
    input: {
      referenceString: [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3],
      frameCount: 3,
    },
  },
  {
    title: 'FCFS Disk Sample',
    moduleType: 'disk',
    algorithm: 'fcfs',
    input: {
      requests: [98, 183, 37, 122, 14, 124, 65, 67],
      initialHead: 53,
      diskStart: 0,
      diskEnd: 199,
      direction: 'right',
    },
  },
  {
    title: 'First Fit Memory Sample',
    moduleType: 'memory',
    algorithm: 'first-fit',
    input: {
      memorySize: 700,
      existingBlocks: [
        { id: 'OS', start: 0, size: 100, type: 'process' },
        { id: 'H1', start: 100, size: 120, type: 'free' },
        { id: 'P0', start: 220, size: 80, type: 'process' },
        { id: 'H2', start: 300, size: 180, type: 'free' },
        { id: 'H3', start: 480, size: 220, type: 'free' },
      ],
      processRequests: [
        { processId: 'P1', size: 90 },
        { processId: 'P2', size: 160 },
        { processId: 'P3', size: 250 },
      ],
    },
  },
]

export function importSampleScenarios(): void {
  if (!isStorageAvailable()) return

  const alreadyInitialized = window.localStorage.getItem(SAMPLES_KEY)
  if (alreadyInitialized) return

  for (const sample of sampleScenarios) {
    saveScenario(sample)
  }

  window.localStorage.setItem(SAMPLES_KEY, 'true')
}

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
