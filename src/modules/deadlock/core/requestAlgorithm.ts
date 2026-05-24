import {
  calculateNeedMatrix,
  cloneBankerInput,
  cloneMatrix,
  cloneVector,
  isNeedLessThanOrEqualToWork,
  runSafetyAlgorithm,
} from './bankersAlgorithm'
import type {
  BankerInput,
  BankerResult,
  BankerStep,
  ResourceRequestDecision,
  ResourceRequestResult,
} from './types'
import { validateResourceRequest } from './validators'

export function runResourceRequestAlgorithm(
  input: BankerInput,
  processId: string,
  request: readonly number[],
): ResourceRequestResult {
  const validation = validateResourceRequest(input, processId, request)
  const errors = validation.issues.map((issue) => issue.message)

  if (!validation.valid) {
    return createRequestResult({
      decision: 'invalid',
      processId,
      request,
      input,
      need: [],
      steps: [],
      errors,
      explanation:
        'The request cannot be evaluated because the input is invalid.',
    })
  }

  const processIndex = input.processIds.indexOf(processId)
  const need = calculateNeedMatrix(input)
  const needRow = need[processIndex]
  const allocationRow = input.allocation[processIndex]
  const finish = input.processIds.map(() => false)
  const steps: BankerStep[] = []

  if (!needRow || !allocationRow) {
    return createRequestResult({
      decision: 'invalid',
      processId,
      request,
      input,
      need,
      steps,
      errors: [`Process "${processId}" could not be evaluated.`],
      explanation: 'The request cannot be evaluated for the selected process.',
    })
  }

  const requestWithinNeed = isNeedLessThanOrEqualToWork(request, needRow)
  steps.push(
    createRequestStep({
      stepNumber: steps.length + 1,
      selectedProcessId: processId,
      workBefore: input.available,
      workAfter: input.available,
      needRow,
      allocationRow,
      canFinish: requestWithinNeed,
      finishBefore: finish,
      finishAfter: finish,
      explanation: requestWithinNeed
        ? `Request for ${processId} is within its remaining Need.`
        : `Request for ${processId} exceeds its remaining Need and must be rejected.`,
    }),
  )

  if (!requestWithinNeed) {
    return createRequestResult({
      decision: 'exceeds-need',
      processId,
      request,
      input,
      need,
      steps,
      explanation:
        'The request is rejected because a process cannot request more than its declared maximum need.',
    })
  }

  const requestWithinAvailable = isNeedLessThanOrEqualToWork(
    request,
    input.available,
  )
  steps.push(
    createRequestStep({
      stepNumber: steps.length + 1,
      selectedProcessId: processId,
      workBefore: input.available,
      workAfter: input.available,
      needRow,
      allocationRow,
      canFinish: requestWithinAvailable,
      finishBefore: finish,
      finishAfter: finish,
      explanation: requestWithinAvailable
        ? 'The request can be tentatively allocated because enough resources are currently available.'
        : 'The request is within Need but exceeds Available, so the process must wait.',
    }),
  )

  if (!requestWithinAvailable) {
    return createRequestResult({
      decision: 'must-wait',
      processId,
      request,
      input,
      need,
      steps,
      warnings: ['The request is valid but cannot be satisfied immediately.'],
      explanation:
        'The process must wait because the requested resources are not currently available.',
    })
  }

  const tentativeInput = createTentativeInput(input, processIndex, request)
  const tentativeNeed = calculateNeedMatrix(tentativeInput)
  const tentativeAllocationRow = tentativeInput.allocation[processIndex]
  const tentativeNeedRow = tentativeNeed[processIndex]

  steps.push(
    createRequestStep({
      stepNumber: steps.length + 1,
      selectedProcessId: processId,
      workBefore: input.available,
      workAfter: tentativeInput.available,
      needRow: tentativeNeedRow ?? needRow,
      allocationRow: tentativeAllocationRow ?? allocationRow,
      canFinish: null,
      finishBefore: finish,
      finishAfter: finish,
      explanation:
        'Pretended allocation: Available is reduced, Allocation is increased, and Need is reduced for the requesting process.',
    }),
  )

  const safetyResult = runSafetyAlgorithm(tentativeInput)
  const safetySteps = renumberSteps(safetyResult.steps, steps.length + 1)
  const allSteps = [...steps, ...safetySteps]
  const decision: ResourceRequestDecision = safetyResult.safe
    ? 'granted'
    : 'unsafe'
  const explanation = safetyResult.safe
    ? 'The tentative state is safe, so the request is granted.'
    : 'The tentative state is unsafe, so the request is denied.'

  allSteps.push(
    createRequestStep({
      stepNumber: allSteps.length + 1,
      selectedProcessId: processId,
      workBefore: safetyResult.finalWork,
      workAfter: safetyResult.finalWork,
      needRow: tentativeNeedRow ?? needRow,
      allocationRow: tentativeAllocationRow ?? allocationRow,
      canFinish: safetyResult.safe,
      finishBefore: input.processIds.map((id) =>
        safetyResult.safeSequence.includes(id),
      ),
      finishAfter: input.processIds.map((id) =>
        safetyResult.safeSequence.includes(id),
      ),
      explanation,
    }),
  )

  return createRequestResult({
    decision,
    processId,
    request,
    input,
    need: tentativeNeed,
    steps: allSteps,
    safetyResult,
    resultingInput: safetyResult.safe ? tentativeInput : null,
    finalAvailable: safetyResult.safe
      ? tentativeInput.available
      : input.available,
    warnings: safetyResult.safe
      ? []
      : ['The request would leave the system in an unsafe state.'],
    explanation,
  })
}

function createTentativeInput(
  input: BankerInput,
  processIndex: number,
  request: readonly number[],
): BankerInput {
  const tentativeInput = cloneBankerInput(input)
  const allocationRow = tentativeInput.allocation[processIndex]

  if (!allocationRow) {
    return tentativeInput
  }

  request.forEach((requestedAmount, resourceIndex) => {
    tentativeInput.available[resourceIndex] =
      (tentativeInput.available[resourceIndex] ?? 0) - requestedAmount
    allocationRow[resourceIndex] =
      (allocationRow[resourceIndex] ?? 0) + requestedAmount
  })

  return tentativeInput
}

function createRequestStep(
  step: Omit<BankerStep, 'selectedProcessId'> & {
    selectedProcessId?: string
  },
): BankerStep {
  const result: BankerStep = {
    stepNumber: step.stepNumber,
    workBefore: cloneVector(step.workBefore),
    needRow: step.needRow ? cloneVector(step.needRow) : null,
    allocationRow: step.allocationRow ? cloneVector(step.allocationRow) : null,
    canFinish: step.canFinish,
    finishBefore: cloneVector(step.finishBefore),
    workAfter: cloneVector(step.workAfter),
    finishAfter: cloneVector(step.finishAfter),
    explanation: step.explanation,
  }

  if (step.selectedProcessId !== undefined) {
    result.selectedProcessId = step.selectedProcessId
  }

  return result
}

function renumberSteps(
  steps: readonly BankerStep[],
  startingStepNumber: number,
): BankerStep[] {
  return steps.map((step, index) => ({
    ...step,
    stepNumber: startingStepNumber + index,
    workBefore: cloneVector(step.workBefore),
    needRow: step.needRow ? cloneVector(step.needRow) : null,
    allocationRow: step.allocationRow ? cloneVector(step.allocationRow) : null,
    finishBefore: cloneVector(step.finishBefore),
    workAfter: cloneVector(step.workAfter),
    finishAfter: cloneVector(step.finishAfter),
  }))
}

function createRequestResult({
  decision,
  processId,
  request,
  input,
  need,
  steps,
  safetyResult = null,
  resultingInput = null,
  finalAvailable,
  errors = [],
  warnings = [],
  explanation,
}: {
  decision: ResourceRequestDecision
  processId: string
  request: readonly number[]
  input: BankerInput
  need: readonly number[][]
  steps: readonly BankerStep[]
  safetyResult?: BankerResult | null
  resultingInput?: BankerInput | null
  finalAvailable?: readonly number[]
  errors?: readonly string[]
  warnings?: readonly string[]
  explanation: string
}): ResourceRequestResult {
  return {
    granted: decision === 'granted',
    decision,
    processId,
    request: cloneVector(request),
    need: cloneMatrix(need),
    steps,
    safetyResult,
    resultingInput: resultingInput ? cloneBankerInput(resultingInput) : null,
    finalAvailable: cloneVector(finalAvailable ?? input.available),
    errors,
    warnings,
    explanation,
  }
}
