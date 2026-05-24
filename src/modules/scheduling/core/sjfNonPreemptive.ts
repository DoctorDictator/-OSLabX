import {
  appendScheduleBlock,
  buildSchedulingResult,
  compareByBurstThenArrivalThenId,
  createRuntimeProcesses,
  createSchedulingStep,
  getCompletedProcessIds,
  getNextArrivalTime,
  getReadyProcessIds,
  isComplete,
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

const algorithmName = 'SJF Non-Preemptive'

export function runSjfNonPreemptiveScheduling(
  processes: readonly ProcessInput[],
): SchedulingResult {
  const normalizedProcesses = assertValidSchedulingInput(processes)
  const runtimeProcesses = createRuntimeProcesses(normalizedProcesses)
  const steps: SchedulingStep[] = []
  const ganttChart: ScheduleBlock[] = []
  let currentTime = 0

  while (!isComplete(runtimeProcesses)) {
    const selectedProcess = selectShortestAvailableProcess(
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
    currentTime += selectedProcess.burstTime
    markComplete(selectedProcess, currentTime)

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
          ).sort((leftId, rightId) => {
            const left = getProcessById(runtimeProcesses, leftId)
            const right = getProcessById(runtimeProcesses, rightId)
            return compareByBurstThenArrivalThenId(left, right)
          }),
          completedProcesses: getCompletedProcessIds(runtimeProcesses),
          ganttChart,
          explanation: `${selectedProcess.id} has the shortest burst among ready processes and runs to completion.`,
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

function selectShortestAvailableProcess(
  processes: readonly ProcessRuntimeState[],
  currentTime: number,
): ProcessRuntimeState | null {
  return (
    processes
      .filter(
        (process) =>
          process.completionTime === null && process.arrivalTime <= currentTime,
      )
      .sort(compareByBurstThenArrivalThenId)[0] ?? null
  )
}

function getProcessById(
  processes: readonly ProcessRuntimeState[],
  processId: string,
): ProcessRuntimeState {
  const process = processes.find((item) => item.id === processId)

  if (!process) {
    throw new Error(`Process "${processId}" was not found.`)
  }

  return process
}
