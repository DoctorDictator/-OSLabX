export interface BankerInput {
  processIds: string[]
  resourceIds: string[]
  allocation: number[][]
  maximum: number[][]
  available: number[]
}

export interface BankerStep {
  stepNumber: number
  selectedProcessId?: string
  workBefore: readonly number[]
  needRow: readonly number[] | null
  allocationRow: readonly number[] | null
  canFinish: boolean | null
  finishBefore: readonly boolean[]
  workAfter: readonly number[]
  finishAfter: readonly boolean[]
  explanation: string
}

export interface BankerResult {
  safe: boolean
  safeSequence: readonly string[]
  need: readonly number[][]
  steps: readonly BankerStep[]
  finalWork: readonly number[]
  unfinishedProcesses: readonly string[]
  errors: readonly string[]
  warnings: readonly string[]
}

export type ResourceRequestDecision =
  | 'granted'
  | 'exceeds-need'
  | 'must-wait'
  | 'unsafe'
  | 'invalid'

export interface ResourceRequestResult {
  granted: boolean
  decision: ResourceRequestDecision
  processId: string
  request: readonly number[]
  need: readonly number[][]
  steps: readonly BankerStep[]
  safetyResult: BankerResult | null
  resultingInput: BankerInput | null
  finalAvailable: readonly number[]
  errors: readonly string[]
  warnings: readonly string[]
  explanation: string
}
