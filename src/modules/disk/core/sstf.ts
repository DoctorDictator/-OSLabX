import {
  buildDiskSchedulingResult,
  removeOneRequest,
  serviceRequest,
} from './metrics'
import type {
  DiskSchedulingInput,
  DiskSchedulingResult,
  DiskSchedulingStep,
} from './types'
import { assertValidDiskSchedulingInput } from './validators'

export function runSstfDiskScheduling(
  input: DiskSchedulingInput,
): DiskSchedulingResult {
  const normalizedInput = assertValidDiskSchedulingInput(input)
  const steps: DiskSchedulingStep[] = []
  let currentHead = normalizedInput.initialHead
  let remainingRequests = [...normalizedInput.requests]

  while (remainingRequests.length > 0) {
    const request = selectNearestRequest(currentHead, remainingRequests)
    currentHead = serviceRequest(
      steps,
      currentHead,
      request,
      remainingRequests,
      `SSTF selects ${request} because it has the shortest seek distance from head ${currentHead}. Ties choose the lower cylinder.`,
    )
    remainingRequests = removeOneRequest(remainingRequests, request)
  }

  return buildDiskSchedulingResult('SSTF', steps)
}

function selectNearestRequest(
  currentHead: number,
  requests: readonly number[],
): number {
  return [...requests].sort((left, right) => {
    const leftDistance = Math.abs(currentHead - left)
    const rightDistance = Math.abs(currentHead - right)

    if (leftDistance !== rightDistance) {
      return leftDistance - rightDistance
    }

    return left - right
  })[0] as number
}
