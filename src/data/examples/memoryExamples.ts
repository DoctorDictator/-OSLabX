import {
  runBestFitAllocation,
  runFirstFitAllocation,
  runWorstFitAllocation,
} from '../../modules/memory/core'
import type {
  MemoryAllocationInput,
  MemoryAllocationResult,
} from '../../modules/memory/core'

export interface MemoryAllocationSample {
  id: string
  name: string
  input: MemoryAllocationInput
}

export const memoryAllocationSamples: readonly MemoryAllocationSample[] = [
  {
    id: 'mixed-holes',
    name: 'Mixed holes',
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
  {
    id: 'fragmented',
    name: 'Fragmented memory',
    input: {
      memorySize: 500,
      existingBlocks: [
        { id: 'A', start: 0, size: 60, type: 'process' },
        { id: 'H1', start: 60, size: 50, type: 'free' },
        { id: 'B', start: 110, size: 70, type: 'process' },
        { id: 'H2', start: 180, size: 90, type: 'free' },
        { id: 'C', start: 270, size: 80, type: 'process' },
        { id: 'H3', start: 350, size: 150, type: 'free' },
      ],
      processRequests: [
        { processId: 'P4', size: 45 },
        { processId: 'P5', size: 95 },
        { processId: 'P6', size: 120 },
      ],
    },
  },
]

export interface MemoryExampleSelfTestResult {
  name: string
  passed: boolean
  errors: readonly string[]
}

export function runMemoryExampleSelfTest(): MemoryExampleSelfTestResult[] {
  const input = memoryAllocationSamples[0]?.input

  if (!input) {
    return [{ name: 'Samples', passed: false, errors: ['No sample found.'] }]
  }

  return [
    testResult('First Fit', runFirstFitAllocation(input)),
    testResult('Best Fit', runBestFitAllocation(input)),
    testResult('Worst Fit', runWorstFitAllocation(input)),
  ]
}

function testResult(
  name: string,
  result: MemoryAllocationResult,
): MemoryExampleSelfTestResult {
  const errors = [
    result.steps.length === 3 ? null : 'Expected one step per request.',
    result.totalFreeMemory >= 0
      ? null
      : 'Total free memory cannot be negative.',
    result.largestFreeBlock >= 0
      ? null
      : 'Largest free block cannot be negative.',
  ].filter((error): error is string => error !== null)

  return {
    name,
    passed: errors.length === 0,
    errors,
  }
}
