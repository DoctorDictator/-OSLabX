export type MemoryAllocationAlgorithmName =
  | 'First Fit'
  | 'Best Fit'
  | 'Worst Fit'

export type MemoryBlockType = 'process' | 'free'

export interface MemoryBlock {
  id: string
  start: number
  size: number
  type: MemoryBlockType
}

export interface MemoryProcessRequest {
  processId: string
  size: number
}

export interface MemoryAllocationInput {
  memorySize: number
  existingBlocks: MemoryBlock[]
  processRequests: MemoryProcessRequest[]
}

export interface MemoryAllocationStep {
  stepNumber: number
  processId: string
  requestedSize: number
  selectedBlockIndex?: number
  blocksBefore: readonly MemoryBlock[]
  blocksAfter: readonly MemoryBlock[]
  allocated: boolean
  reason: string
  explanation: string
}

export interface MemoryAllocationResult {
  algorithmName: MemoryAllocationAlgorithmName
  steps: readonly MemoryAllocationStep[]
  finalBlocks: readonly MemoryBlock[]
  allocatedProcesses: readonly MemoryProcessRequest[]
  failedProcesses: readonly MemoryProcessRequest[]
  internalFragmentation?: number
  externalFragmentation: number
  totalFreeMemory: number
  largestFreeBlock: number
}
