import {
  appendScheduleBlock,
  buildSchedulingResult,
  compareByArrivalThenId,
  createRuntimeProcesses,
  createSchedulingStep,
  getCompletedProcessIds,
  isComplete,
  isSameTime,
  markComplete,
  markFirstStart,
} from './metrics'
import type {
  ProcessInput,
  ProcessRuntimeState,
  RoundRobinOptions,
  ScheduleBlock,
  SchedulingResult,
  SchedulingStep,
} from './types'
import { IDLE_PROCESS_ID } from './types'
import { assertValidSchedulingInput } from './validators'

const algorithmName = 'Round Robin'

export function runRoundRobinScheduling(
  processes: readonly ProcessInput[],
  options: RoundRobinOptions,
): SchedulingResult {
  const normalizedProcesses = assertValidSchedulingInput(processes, {
    requireTimeQuantum: true,
    timeQuantum: options.timeQuantum,
  })
  const runtimeProcesses = createRuntimeProcesses(normalizedProcesses)
  const arrivalOrderedProcesses = [...runtimeProcesses].sort(
    compareByArrivalThenId,
  )
  const readyQueue: ProcessRuntimeState[] = []
  const steps: SchedulingStep[] = []
  const ganttChart: ScheduleBlock[] = []
  let currentTime = 0
  let nextArrivalIndex = 0

  const enqueueArrivalsUpTo = (time: number): void => {
    while (nextArrivalIndex < arrivalOrderedProcesses.length) {
      const process = arrivalOrderedProcesses[nextArrivalIndex]

      if (!process || process.arrivalTime > time) {
        break
      }

      readyQueue.push(process)
      nextArrivalIndex += 1
    }
  }

  enqueueArrivalsUpTo(currentTime)

  while (!isComplete(runtimeProcesses)) {
    if (readyQueue.length === 0) {
      const nextProcess = arrivalOrderedProcesses[nextArrivalIndex]

      if (!nextProcess) {
        break
      }

      const idleBlock = appendScheduleBlock(
        ganttChart,
        IDLE_PROCESS_ID,
        currentTime,
        nextProcess.arrivalTime,
      )

      if (idleBlock) {
        steps.push(
          createSchedulingStep({
            algorithmName,
            stepNumber: steps.length + 1,
            block: idleBlock,
            readyQueue: [],
            completedProcesses: getCompletedProcessIds(runtimeProcesses),
            ganttChart,
            explanation:
              'The ready queue is empty, so the CPU idles until the next process arrives.',
          }),
        )
      }

      currentTime = nextProcess.arrivalTime
      enqueueArrivalsUpTo(currentTime)
      continue
    }

    const selectedProcess = readyQueue.shift()

    if (!selectedProcess) {
      continue
    }

    markFirstStart(selectedProcess, currentTime)
    const startTime = currentTime
    const executedDuration = Math.min(
      options.timeQuantum,
      selectedProcess.remainingTime,
    )
    currentTime += executedDuration
    selectedProcess.remainingTime -= executedDuration
    enqueueArrivalsUpTo(currentTime)

    if (
      selectedProcess.remainingTime <= 0 ||
      isSameTime(selectedProcess.remainingTime, 0)
    ) {
      markComplete(selectedProcess, currentTime)
    } else {
      readyQueue.push(selectedProcess)
    }

    const block = appendScheduleBlock(
      ganttChart,
      selectedProcess.id,
      startTime,
      currentTime,
    )

    if (block) {
      steps.push(
        createSchedulingStep({
          algorithmName,
          stepNumber: steps.length + 1,
          block,
          readyQueue: readyQueue.map((process) => process.id),
          completedProcesses: getCompletedProcessIds(runtimeProcesses),
          ganttChart,
          explanation:
            selectedProcess.completionTime === currentTime
              ? `${selectedProcess.id} completes before or at the end of its time quantum.`
              : `${selectedProcess.id} uses one time quantum and returns to the ready queue.`,
        }),
      )
    }
  }

  return buildSchedulingResult(
    algorithmName,
    normalizedProcesses,
    steps,
    ganttChart,
  )
}
