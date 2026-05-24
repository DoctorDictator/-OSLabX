import { runMemoryAllocation } from './metrics'
import type { MemoryAllocationInput, MemoryAllocationResult } from './types'
import { assertValidMemoryAllocationInput } from './validators'

export function runFirstFitAllocation(
  input: MemoryAllocationInput,
): MemoryAllocationResult {
  const normalizedInput = assertValidMemoryAllocationInput(input)

  return runMemoryAllocation(normalizedInput, 'First Fit', (blocks, request) =>
    blocks.findIndex(
      (block) => block.type === 'free' && block.size >= request.size,
    ),
  )
}
