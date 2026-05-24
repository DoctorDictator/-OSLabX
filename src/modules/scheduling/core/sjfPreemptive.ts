import {
  appendScheduleBlock,
  buildSchedulingResult,
  compareByRemainingThenArrivalThenId,
  createRuntimeProcesses,
  createSchedulingStep,
  getCompletedProcessIds,
  getNextArrivalTime,
  getReadyProcessIds,
  isComplete,
  isSameTime,
  markComplete,
  markFirstStart,
} from './metrics'
import type {
  ProcessInput,
  ProcessRuntimeState,
  ScheduleBlock,
  SchedulingResult,
  SchedulingStep,
} from './types'
import { IDLE_PROCESS_ID } from './types'
import { assertValidSchedulingInput } from './validators'

const algorithmName = 'SJF Preemptive'

export function runSjfPreemptiveScheduling(
  processes: readonly ProcessInput[],
): SchedulingResult {
  const normalizedProcesses = assertValidSchedulingInput(processes)
  const runtimeProcesses = createRuntimeProcesses(normalizedProcesses)
  const steps: SchedulingStep[] = []
  const ganttChart: ScheduleBlock[] = []
  let currentTime = 0

  while (!isComplete(runtimeProcesses)) {
    const selectedProcess = selectShortestRemainingProcess(
      runtimeProcesses,
      currentTime,
    )

    if (!selectedProcess) {
      const nextArrivalTime = getNextArrivalTime(runtimeProcesses, currentTime)

      if (nextArrivalTime === null) {
        break
      }

      const idleBlock = appendScheduleBlock(
        ganttChart,
        IDLE_PROCESS_ID,
        currentTime,
        nextArrivalTime,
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
              'No process is ready, so the CPU idles until the next process arrives.',
          }),
        )
      }

      currentTime = nextArrivalTime
      continue
    }

    markFirstStart(selectedProcess, currentTime)
    const startTime = currentTime
    const nextArrivalTime = getNextArrivalTime(runtimeProcesses, currentTime)
    const completionTime = currentTime + selectedProcess.remainingTime
    const endTime =
      nextArrivalTime === null
        ? completionTime
        : Math.min(completionTime, nextArrivalTime)
    const executedDuration = endTime - startTime

    selectedProcess.remainingTime -= executedDuration
    currentTime = endTime

    if (
      selectedProcess.remainingTime <= 0 ||
      isSameTime(selectedProcess.remainingTime, 0)
    ) {
      markComplete(selectedProcess, currentTime)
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
          readyQueue: getReadyProcessIds(
            runtimeProcesses,
            startTime,
            selectedProcess.id,
          ),
          completedProcesses: getCompletedProcessIds(runtimeProcesses),
          ganttChart,
          explanation:
            selectedProcess.completionTime === currentTime
              ? `${selectedProcess.id} finishes because its remaining time reaches zero.`
              : `${selectedProcess.id} runs until the next arrival point, where shortest remaining time is re-evaluated.`,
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

function selectShortestRemainingProcess(
  processes: readonly ProcessRuntimeState[],
  currentTime: number,
): ProcessRuntimeState | null {
  return (
    processes
      .filter(
        (process) =>
          process.completionTime === null && process.arrivalTime <= currentTime,
      )
      .sort(compareByRemainingThenArrivalThenId)[0] ?? null
  )
}
