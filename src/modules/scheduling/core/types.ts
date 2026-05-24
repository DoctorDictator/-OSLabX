import type {
  SimulationMetadata,
  SimulationResult,
  SimulationStep,
} from '../../../core/types/simulation'

export const IDLE_PROCESS_ID = 'IDLE'

export type SchedulingAlgorithmName =
  | 'FCFS'
  | 'SJF Non-Preemptive'
  | 'SJF Preemptive'
  | 'Round Robin'
  | 'Priority Non-Preemptive'

export interface ProcessInput {
  id: string
  arrivalTime: number
  burstTime: number
  priority?: number
}

export interface ScheduleBlock {
  processId: string
  startTime: number
  endTime: number
  duration: number
}

export interface ProcessSchedulingMetrics {
  processId: string
  arrivalTime: number
  burstTime: number
  priority?: number
  firstStartTime: number
  completionTime: number
  turnaroundTime: number
  waitingTime: number
  responseTime: number
}

export interface SchedulingAggregateMetrics {
  averageWaitingTime: number
  averageTurnaroundTime: number
  averageResponseTime: number
  totalCompletionTime: number
  throughput: number
  cpuUtilization: number
  contextSwitches: number
  busyTime: number
  idleTime: number
  [key: string]: string | number | boolean | null
}

export interface SchedulingStepState {
  currentTime: number
  readyQueue: readonly string[]
  runningProcess: string | null
  completedProcesses: readonly string[]
  ganttChartSoFar: readonly ScheduleBlock[]
  activeBlock: ScheduleBlock
}

export interface SchedulingStepMetadata extends SimulationMetadata {
  algorithmName: SchedulingAlgorithmName
  event: 'idle' | 'execute'
}

export interface SchedulingStep
  extends
    SimulationStep<SchedulingStepState, SchedulingStepMetadata>,
    SchedulingStepState {
  explanation: string
}

export interface SchedulingFinalState {
  ganttChart: readonly ScheduleBlock[]
  processMetrics: Record<string, ProcessSchedulingMetrics>
  completedProcesses: readonly string[]
  totalCompletionTime: number
}

export interface SchedulingResult extends SimulationResult<
  SchedulingStepState,
  SchedulingFinalState,
  SchedulingAggregateMetrics,
  SchedulingStepMetadata
> {
  algorithmName: SchedulingAlgorithmName
  steps: readonly SchedulingStep[]
  ganttChart: readonly ScheduleBlock[]
  processMetrics: Record<string, ProcessSchedulingMetrics>
  averageWaitingTime: number
  averageTurnaroundTime: number
  averageResponseTime: number
  totalCompletionTime: number
  throughput: number
  cpuUtilization: number
  contextSwitches: number
}

export interface RoundRobinOptions {
  timeQuantum: number
}

export interface SchedulingRunConfig {
  requirePriority?: boolean
  timeQuantum?: number
  requireTimeQuantum?: boolean
}

export interface ProcessRuntimeState extends ProcessInput {
  remainingTime: number
  firstStartTime: number | null
  completionTime: number | null
}
