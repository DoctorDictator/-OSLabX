import {
  calculateNeedMatrix,
  runResourceRequestAlgorithm,
  runSafetyAlgorithm,
} from '../../modules/deadlock/core'
import type { BankerInput } from '../../modules/deadlock/core'

export const safeBankerExample: BankerInput = {
  processIds: ['P0', 'P1', 'P2', 'P3', 'P4'],
  resourceIds: ['A', 'B', 'C'],
  allocation: [
    [0, 1, 0],
    [2, 0, 0],
    [3, 0, 2],
    [2, 1, 1],
    [0, 0, 2],
  ],
  maximum: [
    [7, 5, 3],
    [3, 2, 2],
    [9, 0, 2],
    [2, 2, 2],
    [4, 3, 3],
  ],
  available: [3, 3, 2],
}

export const unsafeBankerExample: BankerInput = {
  ...safeBankerExample,
  available: [0, 0, 0],
}

export const grantableRequestExample = {
  input: safeBankerExample,
  processId: 'P1',
  request: [1, 0, 2],
}

export const deniedRequestExample = {
  input: safeBankerExample,
  processId: 'P4',
  request: [3, 3, 0],
}

export interface BankerExampleSelfTestResult {
  name: string
  passed: boolean
  errors: readonly string[]
}

export function runBankerExampleSelfTest(): BankerExampleSelfTestResult[] {
  const safeResult = runSafetyAlgorithm(safeBankerExample)
  const unsafeResult = runSafetyAlgorithm(unsafeBankerExample)
  const grantResult = runResourceRequestAlgorithm(
    grantableRequestExample.input,
    grantableRequestExample.processId,
    grantableRequestExample.request,
  )
  const denyResult = runResourceRequestAlgorithm(
    deniedRequestExample.input,
    deniedRequestExample.processId,
    deniedRequestExample.request,
  )
  const need = calculateNeedMatrix(safeBankerExample)

  return [
    {
      name: 'Need matrix',
      passed: matricesEqual(need, [
        [7, 4, 3],
        [1, 2, 2],
        [6, 0, 0],
        [0, 1, 1],
        [4, 3, 1],
      ]),
      errors: matricesEqual(need, [
        [7, 4, 3],
        [1, 2, 2],
        [6, 0, 0],
        [0, 1, 1],
        [4, 3, 1],
      ])
        ? []
        : ['Need matrix did not match expected values.'],
    },
    {
      name: 'Safe state',
      passed:
        safeResult.safe &&
        arraysEqual(safeResult.safeSequence, ['P1', 'P3', 'P0', 'P2', 'P4']) &&
        safeResult.steps.length > 0,
      errors:
        safeResult.safe &&
        arraysEqual(safeResult.safeSequence, ['P1', 'P3', 'P0', 'P2', 'P4'])
          ? []
          : [
              'Expected the safe example to be detected with deterministic sequence P1 -> P3 -> P0 -> P2 -> P4.',
            ],
    },
    {
      name: 'Unsafe state',
      passed: !unsafeResult.safe && unsafeResult.unfinishedProcesses.length > 0,
      errors: !unsafeResult.safe
        ? []
        : ['Expected the unsafe example to be detected as unsafe.'],
    },
    {
      name: 'Grantable request',
      passed: grantResult.granted && grantResult.decision === 'granted',
      errors: grantResult.granted
        ? []
        : ['Expected the request to be granted.'],
    },
    {
      name: 'Denied unsafe request',
      passed: !denyResult.granted && denyResult.decision === 'unsafe',
      errors:
        !denyResult.granted && denyResult.decision === 'unsafe'
          ? []
          : ['Expected the request to be denied because it is unsafe.'],
    },
  ]
}

function arraysEqual(
  left: readonly string[],
  right: readonly string[],
): boolean {
  return (
    left.length === right.length &&
    left.every((value, index) => value === right[index])
  )
}

function matricesEqual(
  left: readonly number[][],
  right: readonly number[][],
): boolean {
  return (
    left.length === right.length &&
    left.every((row, rowIndex) => {
      const rightRow = right[rowIndex]

      return (
        rightRow !== undefined &&
        row.length === rightRow.length &&
        row.every((value, columnIndex) => value === rightRow[columnIndex])
      )
    })
  )
}
