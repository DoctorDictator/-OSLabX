export type DiskDirection = 'left' | 'right'

export type DiskSchedulingAlgorithmName =
  | 'FCFS'
  | 'SSTF'
  | 'SCAN'
  | 'C-SCAN'
  | 'LOOK'
  | 'C-LOOK'

export interface DiskSchedulingInput {
  requests: number[]
  initialHead: number
  diskStart: number
  diskEnd: number
  direction: DiskDirection
}

export interface DiskSchedulingStep {
  stepNumber: number
  headBefore: number
  headAfter: number
  servicedRequest: number | null
  movement: number
  remainingRequests: readonly number[]
  explanation: string
}

export interface DiskSchedulingResult {
  algorithmName: DiskSchedulingAlgorithmName
  serviceOrder: readonly number[]
  steps: readonly DiskSchedulingStep[]
  totalHeadMovement: number
  averageSeekLength: number
}
