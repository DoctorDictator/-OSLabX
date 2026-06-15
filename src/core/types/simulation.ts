export type SimulationStatus =
  | 'idle'
  | 'prepared'
  | 'running'
  | 'paused'
  | 'completed'
  | 'error'

export type SimulationMetricValue = string | number | boolean | null

export type SimulationMetrics = Record<string, SimulationMetricValue>

export type SimulationMetadata = Record<string, unknown>

export type SimulationEntityId = string | number

export interface SimulationEntityHighlight {
  entityId: SimulationEntityId
  entityType?: string
  label?: string
  reason?: string
}

export interface SimulationStep<
  StateSnapshot = unknown,
  Metadata extends SimulationMetadata = SimulationMetadata,
> {
  id: string
  title: string
  description: string
  timeIndex?: number
  highlightedEntities?: readonly SimulationEntityHighlight[]
  stateSnapshot: StateSnapshot
  explanation: string
  metadata?: Metadata
}

export interface SimulationResult<
  StateSnapshot = unknown,
  FinalState = StateSnapshot,
  Metrics extends SimulationMetrics = SimulationMetrics,
  Metadata extends SimulationMetadata = SimulationMetadata,
> {
  algorithmName: string
  steps: readonly SimulationStep<StateSnapshot, Metadata>[]
  metrics: Metrics
  finalState: FinalState
  warnings?: readonly string[]
  errors?: readonly string[]
}

export interface SimulationTimelineState<
  Result extends SimulationResult = SimulationResult,
> {
  result: Result | null
  status: SimulationStatus
  currentStepIndex: number
  totalSteps: number
  lastError: string | null
}
