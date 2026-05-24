import {
  runFcfsScheduling,
  runPriorityNonPreemptiveScheduling,
  runRoundRobinScheduling,
  runSjfNonPreemptiveScheduling,
  runSjfPreemptiveScheduling,
} from '../../modules/scheduling/core'
import type {
  ProcessInput,
  ScheduleBlock,
  SchedulingResult,
} from '../../modules/scheduling/core'

export const schedulingExampleProcesses: ProcessInput[] = [
  { id: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
  { id: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
  { id: 'P3', arrivalTime: 2, burstTime: 1, priority: 3 },
  { id: 'P4', arrivalTime: 6, burstTime: 2, priority: 2 },
]

export const idleSchedulingExampleProcesses: ProcessInput[] = [
  { id: 'A', arrivalTime: 3, burstTime: 2, priority: 1 },
  { id: 'B', arrivalTime: 5, burstTime: 1, priority: 2 },
]

export interface SchedulingSampleScenario {
  id: string
  name: string
  description: string
  processes: readonly ProcessInput[]
  timeQuantum: number
}

export const schedulingSampleScenarios: readonly SchedulingSampleScenario[] = [
  {
    id: 'simple-no-idle',
    name: 'Simple no idle time',
    description:
      'Four processes arrive early enough that the CPU remains busy after time 0.',
    processes: schedulingExampleProcesses,
    timeQuantum: 2,
  },
  {
    id: 'idle-gap',
    name: 'Idle CPU before first arrival',
    description:
      'The first process arrives at time 3, forcing an initial idle block.',
    processes: idleSchedulingExampleProcesses,
    timeQuantum: 2,
  },
]

interface ExpectedSchedulingSummary {
  ganttChart: readonly ScheduleBlock[]
  averageWaitingTime: number
  averageTurnaroundTime: number
  averageResponseTime: number
  totalCompletionTime: number
  contextSwitches: number
}

interface SchedulingExampleTestCase {
  name: string
  run: () => SchedulingResult
  expected: ExpectedSchedulingSummary
}

export interface SchedulingExampleSelfTestResult {
  name: string
  passed: boolean
  errors: readonly string[]
}

export const schedulingExampleTestCases: readonly SchedulingExampleTestCase[] =
  [
    {
      name: 'FCFS',
      run: () => runFcfsScheduling(schedulingExampleProcesses),
      expected: {
        ganttChart: [
          { processId: 'P1', startTime: 0, endTime: 5, duration: 5 },
          { processId: 'P2', startTime: 5, endTime: 8, duration: 3 },
          { processId: 'P3', startTime: 8, endTime: 9, duration: 1 },
          { processId: 'P4', startTime: 9, endTime: 11, duration: 2 },
        ],
        averageWaitingTime: 3.25,
        averageTurnaroundTime: 6,
        averageResponseTime: 3.25,
        totalCompletionTime: 11,
        contextSwitches: 3,
      },
    },
    {
      name: 'SJF Non-Preemptive',
      run: () => runSjfNonPreemptiveScheduling(schedulingExampleProcesses),
      expected: {
        ganttChart: [
          { processId: 'P1', startTime: 0, endTime: 5, duration: 5 },
          { processId: 'P3', startTime: 5, endTime: 6, duration: 1 },
          { processId: 'P4', startTime: 6, endTime: 8, duration: 2 },
          { processId: 'P2', startTime: 8, endTime: 11, duration: 3 },
        ],
        averageWaitingTime: 2.5,
        averageTurnaroundTime: 5.25,
        averageResponseTime: 2.5,
        totalCompletionTime: 11,
        contextSwitches: 3,
      },
    },
    {
      name: 'SJF Preemptive',
      run: () => runSjfPreemptiveScheduling(schedulingExampleProcesses),
      expected: {
        ganttChart: [
          { processId: 'P1', startTime: 0, endTime: 1, duration: 1 },
          { processId: 'P2', startTime: 1, endTime: 2, duration: 1 },
          { processId: 'P3', startTime: 2, endTime: 3, duration: 1 },
          { processId: 'P2', startTime: 3, endTime: 5, duration: 2 },
          { processId: 'P1', startTime: 5, endTime: 6, duration: 1 },
          { processId: 'P4', startTime: 6, endTime: 8, duration: 2 },
          { processId: 'P1', startTime: 8, endTime: 11, duration: 3 },
        ],
        averageWaitingTime: 1.75,
        averageTurnaroundTime: 4.5,
        averageResponseTime: 0,
        totalCompletionTime: 11,
        contextSwitches: 6,
      },
    },
    {
      name: 'Round Robin',
      run: () =>
        runRoundRobinScheduling(schedulingExampleProcesses, { timeQuantum: 2 }),
      expected: {
        ganttChart: [
          { processId: 'P1', startTime: 0, endTime: 2, duration: 2 },
          { processId: 'P2', startTime: 2, endTime: 4, duration: 2 },
          { processId: 'P3', startTime: 4, endTime: 5, duration: 1 },
          { processId: 'P1', startTime: 5, endTime: 7, duration: 2 },
          { processId: 'P2', startTime: 7, endTime: 8, duration: 1 },
          { processId: 'P4', startTime: 8, endTime: 10, duration: 2 },
          { processId: 'P1', startTime: 10, endTime: 11, duration: 1 },
        ],
        averageWaitingTime: 3.5,
        averageTurnaroundTime: 6.25,
        averageResponseTime: 1.25,
        totalCompletionTime: 11,
        contextSwitches: 6,
      },
    },
    {
      name: 'Priority Non-Preemptive',
      run: () => runPriorityNonPreemptiveScheduling(schedulingExampleProcesses),
      expected: {
        ganttChart: [
          { processId: 'P1', startTime: 0, endTime: 5, duration: 5 },
          { processId: 'P2', startTime: 5, endTime: 8, duration: 3 },
          { processId: 'P4', startTime: 8, endTime: 10, duration: 2 },
          { processId: 'P3', startTime: 10, endTime: 11, duration: 1 },
        ],
        averageWaitingTime: 3.5,
        averageTurnaroundTime: 6.25,
        averageResponseTime: 3.5,
        totalCompletionTime: 11,
        contextSwitches: 3,
      },
    },
  ]

export function runSchedulingExampleSelfTest(): SchedulingExampleSelfTestResult[] {
  return schedulingExampleTestCases.map((testCase) => {
    const result = testCase.run()
    const errors = [
      ...compareGanttCharts(result.ganttChart, testCase.expected.ganttChart),
      compareMetric('averageWaitingTime', result, testCase.expected),
      compareMetric('averageTurnaroundTime', result, testCase.expected),
      compareMetric('averageResponseTime', result, testCase.expected),
      compareMetric('totalCompletionTime', result, testCase.expected),
      compareMetric('contextSwitches', result, testCase.expected),
      result.steps.length === 0 ? 'Expected step-by-step trace data.' : null,
    ].filter((error): error is string => error !== null)

    return {
      name: testCase.name,
      passed: errors.length === 0,
      errors,
    }
  })
}

function compareMetric(
  key: keyof Omit<ExpectedSchedulingSummary, 'ganttChart'>,
  result: SchedulingResult,
  expected: ExpectedSchedulingSummary,
): string | null {
  return isClose(result[key], expected[key])
    ? null
    : `${key}: expected ${expected[key]}, received ${result[key]}.`
}

function compareGanttCharts(
  actual: readonly ScheduleBlock[],
  expected: readonly ScheduleBlock[],
): string[] {
  const errors: string[] = []

  if (actual.length !== expected.length) {
    errors.push(
      `ganttChart length: expected ${expected.length}, received ${actual.length}.`,
    )
  }

  const maxLength = Math.max(actual.length, expected.length)

  for (let index = 0; index < maxLength; index += 1) {
    const actualBlock = actual[index]
    const expectedBlock = expected[index]

    if (!actualBlock || !expectedBlock) {
      continue
    }

    if (
      actualBlock.processId !== expectedBlock.processId ||
      !isClose(actualBlock.startTime, expectedBlock.startTime) ||
      !isClose(actualBlock.endTime, expectedBlock.endTime) ||
      !isClose(actualBlock.duration, expectedBlock.duration)
    ) {
      errors.push(
        `ganttChart[${index}]: expected ${formatBlock(expectedBlock)}, received ${formatBlock(actualBlock)}.`,
      )
    }
  }

  return errors
}

function isClose(left: number, right: number): boolean {
  return Math.abs(left - right) < 1e-9
}

function formatBlock(block: ScheduleBlock): string {
  return `${block.processId}(${block.startTime}-${block.endTime})`
}
