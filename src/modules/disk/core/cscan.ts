import {
  addBoundaryMove,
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

export function runCscanDiskScheduling(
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
        `C-SCAN services ${request} while moving right.`,
      )
      remainingRequests = removeOneRequest(remainingRequests, request)
    }

    if (wrappedRequests.length > 0) {
      currentHead = addBoundaryMove(
        steps,
        currentHead,
        normalizedInput.diskEnd,
        remainingRequests,
        'C-SCAN continues to disk end before wrapping.',
      )
      currentHead = addBoundaryMove(
        steps,
        currentHead,
        normalizedInput.diskStart,
        remainingRequests,
        'C-SCAN jumps from disk end to disk start without servicing requests.',
      )
    }

    for (const request of wrappedRequests) {
      currentHead = serviceRequest(
        steps,
        currentHead,
        request,
        remainingRequests,
        `C-SCAN services ${request} after wrapping to the start.`,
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
        `C-SCAN services ${request} while moving left.`,
      )
      remainingRequests = removeOneRequest(remainingRequests, request)
    }

    if (wrappedRequests.length > 0) {
      currentHead = addBoundaryMove(
        steps,
        currentHead,
        normalizedInput.diskStart,
        remainingRequests,
        'C-SCAN continues to disk start before wrapping.',
      )
      currentHead = addBoundaryMove(
        steps,
        currentHead,
        normalizedInput.diskEnd,
        remainingRequests,
        'C-SCAN jumps from disk start to disk end without servicing requests.',
      )
    }

    for (const request of wrappedRequests) {
      currentHead = serviceRequest(
        steps,
        currentHead,
        request,
        remainingRequests,
        `C-SCAN services ${request} after wrapping to the end.`,
      )
      remainingRequests = removeOneRequest(remainingRequests, request)
    }
  }

  return buildDiskSchedulingResult('C-SCAN', steps)
}
