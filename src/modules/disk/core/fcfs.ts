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

export function runFcfsDiskScheduling(
  input: DiskSchedulingInput,
): DiskSchedulingResult {
  const normalizedInput = assertValidDiskSchedulingInput(input)
  const steps: DiskSchedulingStep[] = []
  let currentHead = normalizedInput.initialHead
  let remainingRequests = [...normalizedInput.requests]

  for (const request of normalizedInput.requests) {
    currentHead = serviceRequest(
      steps,
      currentHead,
      request,
      remainingRequests,
      `FCFS services request ${request} because it is next in the input order.`,
    )
    remainingRequests = removeOneRequest(remainingRequests, request)
  }

  return buildDiskSchedulingResult('FCFS', steps)
}
