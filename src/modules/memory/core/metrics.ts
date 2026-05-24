import type {
  MemoryAllocationAlgorithmName,
  MemoryAllocationInput,
  MemoryAllocationResult,
  MemoryAllocationStep,
  MemoryBlock,
  MemoryProcessRequest,
} from './types'

export function runMemoryAllocation(
  input: MemoryAllocationInput,
  algorithmName: MemoryAllocationAlgorithmName,
  selectBlockIndex: (
    blocks: readonly MemoryBlock[],
    request: MemoryProcessRequest,
  ) => number,
): MemoryAllocationResult {
  let blocks = sortBlocks(input.existingBlocks)
  const steps: MemoryAllocationStep[] = []
  const allocatedProcesses: MemoryProcessRequest[] = []
  const failedProcesses: MemoryProcessRequest[] = []

  for (const request of input.processRequests) {
    const blocksBefore = cloneBlocks(blocks)
    const selectedBlockIndex = selectBlockIndex(blocks, request)

    if (selectedBlockIndex === -1) {
      failedProcesses.push({ ...request })
      steps.push({
        stepNumber: steps.length + 1,
        processId: request.processId,
        requestedSize: request.size,
        blocksBefore,
        blocksAfter: cloneBlocks(blocks),
        allocated: false,
        reason: 'No free block is large enough.',
        explanation: `${request.processId} requests ${request.size}, but no hole can satisfy the allocation.`,
      })
      continue
    }

    const selectedBlock = blocks[selectedBlockIndex]

    if (!selectedBlock) {
      throw new Error('Selected memory block was not found.')
    }

    blocks = allocateIntoBlock(blocks, selectedBlockIndex, request)
    allocatedProcesses.push({ ...request })
    steps.push({
      stepNumber: steps.length + 1,
      processId: request.processId,
      requestedSize: request.size,
      selectedBlockIndex,
      blocksBefore,
      blocksAfter: cloneBlocks(blocks),
      allocated: true,
      reason: `${algorithmName} selected free block ${selectedBlock.id}.`,
      explanation: `${request.processId} is allocated ${request.size} units at address ${selectedBlock.start}. The remaining free space is split if needed.`,
    })
  }

  const metrics = calculateMemoryMetrics(blocks)

  return {
    algorithmName,
    steps,
    finalBlocks: cloneBlocks(blocks),
    allocatedProcesses,
    failedProcesses,
    internalFragmentation: 0,
    ...metrics,
  }
}

export function calculateMemoryMetrics(blocks: readonly MemoryBlock[]) {
  const freeBlocks = blocks.filter((block) => block.type === 'free')
  const totalFreeMemory = freeBlocks.reduce(
    (total, block) => total + block.size,
    0,
  )
  const largestFreeBlock = Math.max(0, ...freeBlocks.map((block) => block.size))

  return {
    totalFreeMemory,
    largestFreeBlock,
    externalFragmentation: totalFreeMemory - largestFreeBlock,
  }
}

export function sortBlocks(blocks: readonly MemoryBlock[]): MemoryBlock[] {
  return [...blocks].sort((left, right) => left.start - right.start)
}

export function cloneBlocks(blocks: readonly MemoryBlock[]): MemoryBlock[] {
  return blocks.map((block) => ({ ...block }))
}

function allocateIntoBlock(
  blocks: readonly MemoryBlock[],
  selectedBlockIndex: number,
  request: MemoryProcessRequest,
): MemoryBlock[] {
  const nextBlocks = cloneBlocks(blocks)
  const selectedBlock = nextBlocks[selectedBlockIndex]

  if (!selectedBlock) {
    return nextBlocks
  }

  const allocatedBlock: MemoryBlock = {
    id: request.processId,
    start: selectedBlock.start,
    size: request.size,
    type: 'process',
  }
  const remainingSize = selectedBlock.size - request.size
  const replacementBlocks: MemoryBlock[] =
    remainingSize > 0
      ? [
          allocatedBlock,
          {
            id: `${selectedBlock.id}-free`,
            start: selectedBlock.start + request.size,
            size: remainingSize,
            type: 'free',
          },
        ]
      : [allocatedBlock]

  nextBlocks.splice(selectedBlockIndex, 1, ...replacementBlocks)
  return sortBlocks(nextBlocks)
}
