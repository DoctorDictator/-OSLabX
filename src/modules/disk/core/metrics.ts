import type {
  DiskSchedulingAlgorithmName,
  DiskSchedulingResult,
  DiskSchedulingStep,
} from './types'

export function createDiskStep({
  stepNumber,
  headBefore,
  headAfter,
  servicedRequest,
  remainingRequests,
  explanation,
}: {
  stepNumber: number
  headBefore: number
  headAfter: number
  servicedRequest: number | null
  remainingRequests: readonly number[]
  explanation: string
}): DiskSchedulingStep {
  return {
    stepNumber,
    headBefore,
    headAfter,
    servicedRequest,
    movement: Math.abs(headAfter - headBefore),
    remainingRequests: [...remainingRequests],
    explanation,
  }
}

export function buildDiskSchedulingResult(
  algorithmName: DiskSchedulingAlgorithmName,
  steps: readonly DiskSchedulingStep[],
): DiskSchedulingResult {
  const serviceOrder = steps
    .map((step) => step.servicedRequest)
    .filter((request): request is number => request !== null)
  const totalHeadMovement = steps.reduce(
    (total, step) => total + step.movement,
    0,
  )

  return {
    algorithmName,
    serviceOrder,
    steps,
    totalHeadMovement,
    averageSeekLength:
      serviceOrder.length > 0 ? totalHeadMovement / serviceOrder.length : 0,
  }
}

export function sortAscending(values: readonly number[]): number[] {
  return [...values].sort((left, right) => left - right)
}

export function sortDescending(values: readonly number[]): number[] {
  return [...values].sort((left, right) => right - left)
}

export function removeOneRequest(
  requests: readonly number[],
  request: number,
): number[] {
  const nextRequests = [...requests]
  const index = nextRequests.indexOf(request)

  if (index !== -1) {
    nextRequests.splice(index, 1)
  }

  return nextRequests
}

export function serviceRequest(
  steps: DiskSchedulingStep[],
  currentHead: number,
  request: number,
  remainingRequests: readonly number[],
  explanation: string,
): number {
  const nextRemainingRequests = removeOneRequest(remainingRequests, request)

  steps.push(
    createDiskStep({
      stepNumber: steps.length + 1,
      headBefore: currentHead,
      headAfter: request,
      servicedRequest: request,
      remainingRequests: nextRemainingRequests,
      explanation,
    }),
  )

  return request
}

export function addBoundaryMove(
  steps: DiskSchedulingStep[],
  currentHead: number,
  boundary: number,
  remainingRequests: readonly number[],
  explanation: string,
): number {
  if (currentHead === boundary) {
    return currentHead
  }

  steps.push(
    createDiskStep({
      stepNumber: steps.length + 1,
      headBefore: currentHead,
      headAfter: boundary,
      servicedRequest: null,
      remainingRequests,
      explanation,
    }),
  )

  return boundary
}
