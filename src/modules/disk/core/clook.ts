import {
  buildDiskSchedulingResult,
  removeOneRequest,
  serviceRequest,
  sortAscending,
  sortDescending,
} from './metrics'
import type {
  DiskSchedulingInput,
  DiskSchedulingResult,
  DiskSchedulingStep,
} from './types'
import { assertValidDiskSchedulingInput } from './validators'

export function runClookDiskScheduling(
  input: DiskSchedulingInput,
): DiskSchedulingResult {
  const normalizedInput = assertValidDiskSchedulingInput(input)
  const steps: DiskSchedulingStep[] = []
  let currentHead = normalizedInput.initialHead
  let remainingRequests = [...normalizedInput.requests]

  if (normalizedInput.direction === 'right') {
    const rightRequests = sortAscending(
      remainingRequests.filter((request) => request >= currentHead),
    )
    const wrappedRequests = sortAscending(
      remainingRequests.filter((request) => request < currentHead),
    )

    for (const request of rightRequests) {
      currentHead = serviceRequest(
        steps,
        currentHead,
        request,
        remainingRequests,
        `C-LOOK services ${request} while moving right.`,
      )
      remainingRequests = removeOneRequest(remainingRequests, request)
    }

    for (const request of wrappedRequests) {
      currentHead = serviceRequest(
        steps,
        currentHead,
        request,
        remainingRequests,
        `C-LOOK jumps to the lowest remaining request and services ${request}.`,
      )
      remainingRequests = removeOneRequest(remainingRequests, request)
    }
  } else {
    const leftRequests = sortDescending(
      remainingRequests.filter((request) => request <= currentHead),
    )
    const wrappedRequests = sortDescending(
      remainingRequests.filter((request) => request > currentHead),
    )

    for (const request of leftRequests) {
      currentHead = serviceRequest(
        steps,
        currentHead,
        request,
        remainingRequests,
        `C-LOOK services ${request} while moving left.`,
      )
      remainingRequests = removeOneRequest(remainingRequests, request)
    }

    for (const request of wrappedRequests) {
      currentHead = serviceRequest(
        steps,
        currentHead,
        request,
        remainingRequests,
        `C-LOOK jumps to the highest remaining request and services ${request}.`,
      )
      remainingRequests = removeOneRequest(remainingRequests, request)
    }
  }

  return buildDiskSchedulingResult('C-LOOK', steps)
}
