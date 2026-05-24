import type { BankerInput, BankerResult, BankerStep } from './types'
import { validateBankerInput } from './validators'

export function calculateNeedMatrix(input: BankerInput): number[][] {
  return input.maximum.map((maximumRow, rowIndex) => {
    const allocationRow = input.allocation[rowIndex] ?? []

    return maximumRow.map((maximumValue, columnIndex) => {
      const allocationValue = allocationRow[columnIndex] ?? 0
      return maximumValue - allocationValue
    })
  })
}

export function runSafetyAlgorithm(input: BankerInput): BankerResult {
  const validation = validateBankerInput(input)
  const errors = validation.issues.map((issue) => issue.message)

  if (!validation.valid) {
    return {
      safe: false,
      safeSequence: [],
      need: [],
      steps: [],
      finalWork: cloneVector(input.available),
      unfinishedProcesses: cloneVector(input.processIds),
      errors,
      warnings: [],
    }
  }

  const need = calculateNeedMatrix(input)
  const work = cloneVector(input.available)
  const finish = input.processIds.map(() => false)
  const safeSequence: string[] = []
  const steps: BankerStep[] = []

  steps.push(
    createStep({
      stepNumber: steps.length + 1,
      workBefore: work,
      workAfter: work,
      finishBefore: finish,
      finishAfter: finish,
      explanation:
        'Calculated Need = Maximum - Allocation for every process and resource.',
    }),
  )

  steps.push(
    createStep({
      stepNumber: steps.length + 1,
      workBefore: work,
      workAfter: work,
      finishBefore: finish,
      finishAfter: finish,
      explanation:
        'Initialized Work from Available and set every Finish value to false.',
    }),
  )

  while (true) {
    let selectedProcessIndex: number | null = null

    for (
      let processIndex = 0;
      processIndex < input.processIds.length;
      processIndex += 1
    ) {
      if (finish[processIndex]) {
        continue
      }

      const processId = input.processIds[processIndex]
      const needRow = need[processIndex]
      const allocationRow = input.allocation[processIndex]

      if (!processId || !needRow || !allocationRow) {
        continue
      }

      const canFinish = isNeedLessThanOrEqualToWork(needRow, work)

      steps.push(
        createStep({
          stepNumber: steps.length + 1,
          selectedProcessId: processId,
          workBefore: work,
          needRow,
          allocationRow,
          canFinish,
          finishBefore: finish,
          workAfter: work,
          finishAfter: finish,
          explanation: canFinish
            ? `${processId} can finish because its Need is less than or equal to Work.`
            : `${processId} cannot finish yet because its Need exceeds the current Work vector.`,
        }),
      )

      if (canFinish) {
        selectedProcessIndex = processIndex
        break
      }
    }

    if (selectedProcessIndex === null) {
      break
    }

    const processId = input.processIds[selectedProcessIndex]
    const allocationRow = input.allocation[selectedProcessIndex]
    const needRow = need[selectedProcessIndex]

    if (!processId || !allocationRow || !needRow) {
      break
    }

    const workBeforeUpdate = cloneVector(work)
    const finishBeforeUpdate = cloneVector(finish)

    addVectorInto(work, allocationRow)
    finish[selectedProcessIndex] = true
    safeSequence.push(processId)

    steps.push(
      createStep({
        stepNumber: steps.length + 1,
        selectedProcessId: processId,
        workBefore: workBeforeUpdate,
        needRow,
        allocationRow,
        canFinish: true,
        finishBefore: finishBeforeUpdate,
        workAfter: work,
        finishAfter: finish,
        explanation: `${processId} finishes, releases its Allocation back to Work, and is appended to the safe sequence.`,
      }),
    )
  }

  const unfinishedProcesses = input.processIds.filter(
    (_, index) => !finish[index],
  )
  const safe = unfinishedProcesses.length === 0

  steps.push(
    createStep({
      stepNumber: steps.length + 1,
      workBefore: work,
      workAfter: work,
      finishBefore: finish,
      finishAfter: finish,
      canFinish: safe,
      explanation: safe
        ? `All processes can finish. The system is safe with sequence ${safeSequence.join(' -> ')}.`
        : `No unfinished process can satisfy Need <= Work. The system is unsafe.`,
    }),
  )

  return {
    safe,
    safeSequence,
    need,
    steps,
    finalWork: cloneVector(work),
    unfinishedProcesses,
    errors: [],
    warnings: safe ? [] : ['The system is unsafe for the provided state.'],
  }
}

export function isNeedLessThanOrEqualToWork(
  needRow: readonly number[],
  work: readonly number[],
): boolean {
  return needRow.every((needValue, index) => needValue <= (work[index] ?? 0))
}

export function cloneBankerInput(input: BankerInput): BankerInput {
  return {
    processIds: cloneVector(input.processIds),
    resourceIds: cloneVector(input.resourceIds),
    allocation: cloneMatrix(input.allocation),
    maximum: cloneMatrix(input.maximum),
    available: cloneVector(input.available),
  }
}

export function cloneMatrix(matrix: readonly number[][]): number[][] {
  return matrix.map((row) => cloneVector(row))
}

export function cloneVector<Value>(vector: readonly Value[]): Value[] {
  return [...vector]
}

function createStep(
  step: Omit<
    BankerStep,
    'needRow' | 'allocationRow' | 'canFinish' | 'selectedProcessId'
  > &
    Partial<
      Pick<
        BankerStep,
        'needRow' | 'allocationRow' | 'canFinish' | 'selectedProcessId'
      >
    >,
): BankerStep {
  const result: BankerStep = {
    stepNumber: step.stepNumber,
    workBefore: cloneVector(step.workBefore),
    needRow: step.needRow ? cloneVector(step.needRow) : null,
    allocationRow: step.allocationRow ? cloneVector(step.allocationRow) : null,
    canFinish: step.canFinish ?? null,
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

function addVectorInto(target: number[], source: readonly number[]): void {
  source.forEach((value, index) => {
    target[index] = (target[index] ?? 0) + value
  })
}
