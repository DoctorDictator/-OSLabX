import {
  runClookDiskScheduling,
  runCscanDiskScheduling,
  runFcfsDiskScheduling,
  runLookDiskScheduling,
  runScanDiskScheduling,
  runSstfDiskScheduling,
} from '../../modules/disk/core'
import type {
  DiskSchedulingInput,
  DiskSchedulingResult,
} from '../../modules/disk/core'

export const diskSchedulingExample: DiskSchedulingInput = {
  requests: [98, 183, 37, 122, 14, 124, 65, 67],
  initialHead: 53,
  diskStart: 0,
  diskEnd: 199,
  direction: 'right',
}

export interface DiskSchedulingSample {
  id: string
  name: string
  input: DiskSchedulingInput
}

export const diskSchedulingSamples: readonly DiskSchedulingSample[] = [
  {
    id: 'classic',
    name: 'Classic disk queue',
    input: diskSchedulingExample,
  },
  {
    id: 'left-scan',
    name: 'Left-moving queue',
    input: {
      requests: [10, 22, 20, 2, 40, 6, 38],
      initialHead: 20,
      diskStart: 0,
      diskEnd: 49,
      direction: 'left',
    },
  },
]

export interface DiskExampleSelfTestResult {
  name: string
  passed: boolean
  errors: readonly string[]
}

export function runDiskExampleSelfTest(): DiskExampleSelfTestResult[] {
  return [
    testDiskResult(
      'FCFS',
      runFcfsDiskScheduling(diskSchedulingExample),
      [98, 183, 37, 122, 14, 124, 65, 67],
      640,
    ),
    testDiskResult(
      'SSTF',
      runSstfDiskScheduling(diskSchedulingExample),
      [65, 67, 37, 14, 98, 122, 124, 183],
      236,
    ),
    testDiskResult(
      'SCAN',
      runScanDiskScheduling(diskSchedulingExample),
      [65, 67, 98, 122, 124, 183, 37, 14],
      331,
    ),
    testDiskResult(
      'C-SCAN',
      runCscanDiskScheduling(diskSchedulingExample),
      [65, 67, 98, 122, 124, 183, 14, 37],
      382,
    ),
    testDiskResult(
      'LOOK',
      runLookDiskScheduling(diskSchedulingExample),
      [65, 67, 98, 122, 124, 183, 37, 14],
      299,
    ),
    testDiskResult(
      'C-LOOK',
      runClookDiskScheduling(diskSchedulingExample),
      [65, 67, 98, 122, 124, 183, 14, 37],
      322,
    ),
  ]
}

function testDiskResult(
  name: string,
  result: DiskSchedulingResult,
  expectedServiceOrder: readonly number[],
  expectedTotalMovement: number,
): DiskExampleSelfTestResult {
  const errors = [
    arraysEqual(result.serviceOrder, expectedServiceOrder)
      ? null
      : `Expected service order ${expectedServiceOrder.join(', ')}, received ${result.serviceOrder.join(', ')}.`,
    result.totalHeadMovement === expectedTotalMovement
      ? null
      : `Expected total movement ${expectedTotalMovement}, received ${result.totalHeadMovement}.`,
    result.steps.length > 0 ? null : 'Expected trace steps.',
  ].filter((error): error is string => error !== null)

  return {
    name,
    passed: errors.length === 0,
    errors,
  }
}

function arraysEqual(
  left: readonly number[],
  right: readonly number[],
): boolean {
  return (
    left.length === right.length &&
    left.every((value, index) => value === right[index])
  )
}
