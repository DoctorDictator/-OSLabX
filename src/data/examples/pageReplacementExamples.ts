import {
  runFifoPageReplacement,
  runLruPageReplacement,
  runOptimalPageReplacement,
  runSecondChancePageReplacement,
} from '../../modules/paging/core'
import type {
  PageReplacementInput,
  PageReplacementResult,
} from '../../modules/paging/core'

export interface PageReplacementSample {
  id: string
  name: string
  input: PageReplacementInput
}

export const pageReplacementSamples: readonly PageReplacementSample[] = [
  {
    id: 'classic',
    name: 'Classic 3-frame reference',
    input: {
      referenceString: [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3],
      frameCount: 3,
    },
  },
  {
    id: 'locality',
    name: 'Locality with repeated pages',
    input: {
      referenceString: [1, 2, 3, 1, 2, 4, 1, 2, 5, 1, 2, 3, 4, 5],
      frameCount: 4,
    },
  },
]

export interface PageReplacementSelfTestResult {
  name: string
  passed: boolean
  errors: readonly string[]
}

export function runPageReplacementExampleSelfTest(): PageReplacementSelfTestResult[] {
  const input = pageReplacementSamples[0]?.input

  if (!input) {
    return [
      {
        name: 'Samples',
        passed: false,
        errors: ['No page replacement sample input was found.'],
      },
    ]
  }

  return [
    testResult('FIFO', runFifoPageReplacement(input), 10),
    testResult('LRU', runLruPageReplacement(input), 9),
    testResult('Optimal', runOptimalPageReplacement(input), 7),
    testResult('Second Chance', runSecondChancePageReplacement(input), 9),
  ]
}

function testResult(
  name: string,
  result: PageReplacementResult,
  expectedFaults: number,
): PageReplacementSelfTestResult {
  const errors = [
    result.steps.length === result.totalReferences
      ? null
      : 'Expected one step for each reference.',
    result.pageFaults === expectedFaults
      ? null
      : `Expected ${expectedFaults} faults, received ${result.pageFaults}.`,
    result.pageHits + result.pageFaults === result.totalReferences
      ? null
      : 'Hits plus faults must equal total references.',
  ].filter((error): error is string => error !== null)

  return {
    name,
    passed: errors.length === 0,
    errors,
  }
}
