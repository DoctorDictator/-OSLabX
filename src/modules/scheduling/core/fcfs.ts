import {
  appendScheduleBlock,
  buildSchedulingResult,
  compareByArrivalThenId,
  createRuntimeProcesses,
  createSchedulingStep,
  getCompletedProcessIds,
  getReadyProcessIds,
  markComplete,
  markFirstStart,
} from './metrics'
import type {
  ProcessInput,
  ScheduleBlock,
  SchedulingResult,
  SchedulingStep,
} from './types'
import { IDLE_PROCESS_ID } from './types'
import { assertValidSchedulingInput } from './validators'

const algorithmName = 'FCFS'

export function runFcfsScheduling(
  processes: readonly ProcessInput[],
): SchedulingResult {
  const normalizedProcesses = assertValidSchedulingInput(processes)
  const runtimeProcesses = createRuntimeProcesses(normalizedProcesses).sort(
    compareByArrivalThenId,
  )
  const steps: SchedulingStep[] = []
  const ganttChart: ScheduleBlock[] = []
  let currentTime = 0

  for (const process of runtimeProcesses) {
    if (currentTime < process.arrivalTime) {
      const idleBlock = appendScheduleBlock(
        ganttChart,
        IDLE_PROCESS_ID,
        currentTime,
        process.arrivalTime,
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
              'No process has arrived, so the CPU remains idle until the next arrival.',
          }),
        )
      }

      currentTime = process.arrivalTime
    }

    markFirstStart(process, currentTime)
    const startTime = currentTime
    currentTime += process.burstTime
    markComplete(process, currentTime)

    const block = appendScheduleBlock(
      ganttChart,
      process.id,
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
            process.id,
          ),
          completedProcesses: getCompletedProcessIds(runtimeProcesses),
          ganttChart,
          explanation: `${process.id} runs in arrival order until its burst is complete.`,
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
