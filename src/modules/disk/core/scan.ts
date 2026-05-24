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

export function runScanDiskScheduling(
  input: DiskSchedulingInput,
): DiskSchedulingResult {
  const normalizedInput = assertValidDiskSchedulingInput(input)
  const steps: DiskSchedulingStep[] = []
  let currentHead = normalizedInput.initialHead
  let remainingRequests = [...normalizedInput.requests]
  const rightRequests = sortAscending(
    remainingRequests.filter((request) => request >= currentHead),
  )
  const leftRequests = sortDescending(
    remainingRequests.filter((request) => request < currentHead),
  )
  const firstPass =
    normalizedInput.direction === 'right' ? rightRequests : leftRequests
  const secondPass =
    normalizedInput.direction === 'right' ? leftRequests : rightRequests
  const boundary =
    normalizedInput.direction === 'right'
      ? normalizedInput.diskEnd
      : normalizedInput.diskStart

  for (const request of firstPass) {
    currentHead = serviceRequest(
      steps,
      currentHead,
      request,
      remainingRequests,
      `SCAN services ${request} while moving ${normalizedInput.direction}.`,
    )
    remainingRequests = removeOneRequest(remainingRequests, request)
  }

  currentHead = addBoundaryMove(
    steps,
    currentHead,
    boundary,
    remainingRequests,
    `SCAN continues to disk ${normalizedInput.direction === 'right' ? 'end' : 'start'} before reversing direction.`,
  )

  for (const request of secondPass) {
    currentHead = serviceRequest(
      steps,
      currentHead,
      request,
      remainingRequests,
      `SCAN services ${request} after reversing direction.`,
    )
    remainingRequests = removeOneRequest(remainingRequests, request)
  }

  return buildDiskSchedulingResult('SCAN', steps)
}
