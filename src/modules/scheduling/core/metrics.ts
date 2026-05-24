import type {
  ProcessInput,
  ProcessRuntimeState,
  ProcessSchedulingMetrics,
  ScheduleBlock,
  SchedulingAggregateMetrics,
  SchedulingAlgorithmName,
  SchedulingResult,
  SchedulingStep,
  SchedulingStepState,
} from './types'
import { IDLE_PROCESS_ID } from './types'

const TIME_EPSILON = 1e-9

interface CreateSchedulingStepParams {
  algorithmName: SchedulingAlgorithmName
  stepNumber: number
  block: ScheduleBlock
  readyQueue: readonly string[]
  completedProcesses: readonly string[]
  ganttChart: readonly ScheduleBlock[]
  explanation: string
}

export function compareByArrivalThenId(
  left: Pick<ProcessInput, 'arrivalTime' | 'id'>,
  right: Pick<ProcessInput, 'arrivalTime' | 'id'>,
): number {
  const arrivalDifference = left.arrivalTime - right.arrivalTime

  if (!isSameTime(arrivalDifference, 0)) {
    return arrivalDifference
  }

  return left.id.localeCompare(right.id)
}

export function compareByBurstThenArrivalThenId(
  left: Pick<ProcessInput, 'arrivalTime' | 'burstTime' | 'id'>,
  right: Pick<ProcessInput, 'arrivalTime' | 'burstTime' | 'id'>,
): number {
  const burstDifference = left.burstTime - right.burstTime

  if (!isSameTime(burstDifference, 0)) {
    return burstDifference
  }

  return compareByArrivalThenId(left, right)
}

export function compareByPriorityThenArrivalThenId(
  left: Required<Pick<ProcessInput, 'priority'>> &
    Pick<ProcessInput, 'arrivalTime' | 'id'>,
  right: Required<Pick<ProcessInput, 'priority'>> &
    Pick<ProcessInput, 'arrivalTime' | 'id'>,
): number {
  const priorityDifference = left.priority - right.priority

  if (!isSameTime(priorityDifference, 0)) {
    return priorityDifference
  }

  return compareByArrivalThenId(left, right)
}

export function compareByRemainingThenArrivalThenId(
  left: ProcessRuntimeState,
  right: ProcessRuntimeState,
): number {
  const remainingDifference = left.remainingTime - right.remainingTime

  if (!isSameTime(remainingDifference, 0)) {
    return remainingDifference
  }

  return compareByArrivalThenId(left, right)
}

export function createRuntimeProcesses(
  processes: readonly ProcessInput[],
): ProcessRuntimeState[] {
  return processes.map((process) => ({
    ...process,
    remainingTime: process.burstTime,
    firstStartTime: null,
    completionTime: null,
  }))
}

export function appendScheduleBlock(
  ganttChart: ScheduleBlock[],
  processId: string,
  startTime: number,
  endTime: number,
): ScheduleBlock | null {
  const duration = endTime - startTime

  if (duration <= TIME_EPSILON) {
    return null
  }

  const previousBlock = ganttChart[ganttChart.length - 1]

  if (
    previousBlock &&
    previousBlock.processId === processId &&
    isSameTime(previousBlock.endTime, startTime)
  ) {
    const mergedBlock = {
      ...previousBlock,
      endTime,
      duration: previousBlock.duration + duration,
    }
    ganttChart[ganttChart.length - 1] = mergedBlock
    return mergedBlock
  }

  const block = {
    processId,
    startTime,
    endTime,
    duration,
  }
  ganttChart.push(block)
  return block
}

export function createSchedulingStep({
  algorithmName,
  stepNumber,
  block,
  readyQueue,
  completedProcesses,
  ganttChart,
  explanation,
}: CreateSchedulingStepParams): SchedulingStep {
  const runningProcess =
    block.processId === IDLE_PROCESS_ID ? null : block.processId
  const title = runningProcess ? `Run ${runningProcess}` : 'CPU idle'
  const description = runningProcess
    ? `${runningProcess} executes from ${block.startTime} to ${block.endTime}.`
    : `CPU is idle from ${block.startTime} to ${block.endTime}.`
  const stateSnapshot: SchedulingStepState = {
    currentTime: block.endTime,
    readyQueue: [...readyQueue],
    runningProcess,
    completedProcesses: [...completedProcesses],
    ganttChartSoFar: cloneGanttChart(ganttChart),
    activeBlock: { ...block },
  }

  return {
    id: `${algorithmName.toLowerCase().replaceAll(' ', '-')}-${stepNumber}`,
    title,
    description,
    timeIndex: block.startTime,
    highlightedEntities: runningProcess
      ? [
          {
            entityId: runningProcess,
            entityType: 'process',
            label: runningProcess,
            reason: 'Running process for this step.',
          },
        ]
      : [],
    ...stateSnapshot,
    stateSnapshot,
    explanation,
    metadata: {
      algorithmName,
      event: runningProcess ? 'execute' : 'idle',
    },
  }
}

export function buildSchedulingResult(
  algorithmName: SchedulingAlgorithmName,
  processes: readonly ProcessInput[],
  steps: readonly SchedulingStep[],
  ganttChart: readonly ScheduleBlock[],
): SchedulingResult {
  const processMetrics = calculateProcessMetrics(processes, ganttChart)
  const aggregateMetrics = calculateAggregateMetrics(processes, ganttChart)

  return {
    algorithmName,
    steps,
    ganttChart: cloneGanttChart(ganttChart),
    processMetrics,
    averageWaitingTime: aggregateMetrics.averageWaitingTime,
    averageTurnaroundTime: aggregateMetrics.averageTurnaroundTime,
    averageResponseTime: aggregateMetrics.averageResponseTime,
    totalCompletionTime: aggregateMetrics.totalCompletionTime,
    throughput: aggregateMetrics.throughput,
    cpuUtilization: aggregateMetrics.cpuUtilization,
    contextSwitches: aggregateMetrics.contextSwitches,
    metrics: aggregateMetrics,
    finalState: {
      ganttChart: cloneGanttChart(ganttChart),
      processMetrics,
      completedProcesses: Object.keys(processMetrics).sort(),
      totalCompletionTime: aggregateMetrics.totalCompletionTime,
    },
  }
}

export function getReadyProcessIds(
  processes: readonly ProcessRuntimeState[],
  currentTime: number,
  excludeProcessId?: string,
): string[] {
  return processes
    .filter(
      (process) =>
        process.completionTime === null &&
        process.arrivalTime <= currentTime + TIME_EPSILON &&
        process.id !== excludeProcessId,
    )
    .sort(compareByArrivalThenId)
    .map((process) => process.id)
}

export function getCompletedProcessIds(
  processes: readonly ProcessRuntimeState[],
): string[] {
  return processes
    .filter((process) => process.completionTime !== null)
    .sort(compareByArrivalThenId)
    .map((process) => process.id)
}

export function getNextArrivalTime(
  processes: readonly ProcessRuntimeState[],
  currentTime: number,
): number | null {
  const futureArrivalTimes = processes
    .filter(
      (process) =>
        process.completionTime === null &&
        process.arrivalTime > currentTime + TIME_EPSILON,
    )
    .map((process) => process.arrivalTime)

  if (futureArrivalTimes.length === 0) {
    return null
  }

  return Math.min(...futureArrivalTimes)
}

export function isComplete(processes: readonly ProcessRuntimeState[]): boolean {
  return processes.every((process) => process.completionTime !== null)
}

export function markFirstStart(
  process: ProcessRuntimeState,
  currentTime: number,
): void {
  if (process.firstStartTime === null) {
    process.firstStartTime = currentTime
  }
}

export function markComplete(
  process: ProcessRuntimeState,
  completionTime: number,
): void {
  process.remainingTime = 0
  process.completionTime = completionTime
}

export function isSameTime(left: number, right: number): boolean {
  return Math.abs(left - right) <= TIME_EPSILON
}

function calculateProcessMetrics(
  processes: readonly ProcessInput[],
  ganttChart: readonly ScheduleBlock[],
): Record<string, ProcessSchedulingMetrics> {
  const result: Record<string, ProcessSchedulingMetrics> = {}

  for (const process of processes) {
    const firstBlock = ganttChart.find(
      (block) => block.processId === process.id,
    )
    const lastBlock = [...ganttChart]
      .reverse()
      .find((block) => block.processId === process.id)

    if (!firstBlock || !lastBlock) {
      throw new Error(`Process "${process.id}" did not complete.`)
    }

    const completionTime = lastBlock.endTime
    const turnaroundTime = completionTime - process.arrivalTime
    const waitingTime = turnaroundTime - process.burstTime
    const responseTime = firstBlock.startTime - process.arrivalTime

    const metric: ProcessSchedulingMetrics = {
      processId: process.id,
      arrivalTime: process.arrivalTime,
      burstTime: process.burstTime,
      firstStartTime: firstBlock.startTime,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
    }

    if (process.priority !== undefined) {
      metric.priority = process.priority
    }

    result[process.id] = metric
  }

  return result
}

function calculateAggregateMetrics(
  processes: readonly ProcessInput[],
  ganttChart: readonly ScheduleBlock[],
): SchedulingAggregateMetrics {
  const processMetrics = calculateProcessMetrics(processes, ganttChart)
  const metrics = Object.values(processMetrics)
  const processCount = processes.length
  const totalCompletionTime = ganttChart[ganttChart.length - 1]?.endTime ?? 0
  const busyTime = ganttChart
    .filter((block) => block.processId !== IDLE_PROCESS_ID)
    .reduce((total, block) => total + block.duration, 0)
  const idleTime = totalCompletionTime - busyTime

  return {
    averageWaitingTime:
      metrics.reduce((total, metric) => total + metric.waitingTime, 0) /
      processCount,
    averageTurnaroundTime:
      metrics.reduce((total, metric) => total + metric.turnaroundTime, 0) /
      processCount,
    averageResponseTime:
      metrics.reduce((total, metric) => total + metric.responseTime, 0) /
      processCount,
    totalCompletionTime,
    throughput:
      totalCompletionTime > 0 ? processCount / totalCompletionTime : 0,
    cpuUtilization:
      totalCompletionTime > 0 ? (busyTime / totalCompletionTime) * 100 : 0,
    contextSwitches: countContextSwitches(ganttChart),
    busyTime,
    idleTime,
  }
}

function countContextSwitches(ganttChart: readonly ScheduleBlock[]): number {
  let contextSwitches = 0
  let previousProcessId: string | null = null

  for (const block of ganttChart) {
    if (block.processId === IDLE_PROCESS_ID) {
      continue
    }

    if (previousProcessId !== null && previousProcessId !== block.processId) {
      contextSwitches += 1
    }

    previousProcessId = block.processId
  }

  return contextSwitches
}

function cloneGanttChart(
  ganttChart: readonly ScheduleBlock[],
): ScheduleBlock[] {
  return ganttChart.map((block) => ({ ...block }))
}
