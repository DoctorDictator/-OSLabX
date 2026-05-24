import { runMemoryAllocation } from './metrics'
import type { MemoryAllocationInput, MemoryAllocationResult } from './types'
import { assertValidMemoryAllocationInput } from './validators'

export function runBestFitAllocation(
  input: MemoryAllocationInput,
): MemoryAllocationResult {
  const normalizedInput = assertValidMemoryAllocationInput(input)

  return runMemoryAllocation(normalizedInput, 'Best Fit', (blocks, request) => {
    let selectedIndex = -1
    let selectedSize = Number.POSITIVE_INFINITY

    blocks.forEach((block, index) => {
      if (
        block.type === 'free' &&
        block.size >= request.size &&
        block.size < selectedSize
      ) {
        selectedIndex = index
        selectedSize = block.size
      }
    })

    return selectedIndex
  })
}
