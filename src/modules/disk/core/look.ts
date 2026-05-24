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

export function runLookDiskScheduling(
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

  for (const request of firstPass) {
    currentHead = serviceRequest(
      steps,
      currentHead,
      request,
      remainingRequests,
      `LOOK services ${request} while moving ${normalizedInput.direction}.`,
    )
    remainingRequests = removeOneRequest(remainingRequests, request)
  }

  for (const request of secondPass) {
    currentHead = serviceRequest(
      steps,
      currentHead,
      request,
      remainingRequests,
      `LOOK reverses at the last request in direction and services ${request}.`,
    )
    remainingRequests = removeOneRequest(remainingRequests, request)
  }

  return buildDiskSchedulingResult('LOOK', steps)
}
