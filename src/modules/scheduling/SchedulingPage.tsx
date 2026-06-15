import { useMemo, useState } from 'react'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Card } from '../../components/common/Card'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import { Input } from '../../components/common/Input'
import { SectionHeader } from '../../components/common/SectionHeader'
import { Select } from '../../components/common/Select'
import { SimulationActions } from '../../components/common/SimulationActions'
import { Table } from '../../components/common/Table'
import type { TableColumn } from '../../components/common/Table'
import { StepControls } from '../../components/visualizers/StepControls'
import { StepExplanationPanel } from '../../components/visualizers/StepExplanationPanel'
import { useStepSimulation } from '../../core/hooks/useStepSimulation'
import { useTutorial } from '../../core/hooks/useTutorial'
import { TutorialOverlay } from '../../components/common/TutorialOverlay'
import type { SavedScenario } from '../../core/storage/scenarioStorage'
import { classNames } from '../../core/utils/classNames'
import { schedulingSampleScenarios } from '../../data/examples/schedulingExamples'
import { schedulingTutorial } from '../../data/tutorials/schedulingTutorial'
import {
  IDLE_PROCESS_ID,
  runFcfsScheduling,
  runPriorityNonPreemptiveScheduling,
  runRoundRobinScheduling,
  runSjfNonPreemptiveScheduling,
  runSjfPreemptiveScheduling,
  validateSchedulingInput,
  type ProcessInput,
  type ProcessSchedulingMetrics,
  type ScheduleBlock,
  type SchedulingAggregateMetrics,
  type SchedulingAlgorithmName,
  type SchedulingFinalState,
  type SchedulingResult,
  type SchedulingStepMetadata,
  type SchedulingStepState,
} from './core'

type SchedulingAlgorithmId =
  | 'fcfs'
  | 'sjf-non-preemptive'
  | 'sjf-preemptive'
  | 'round-robin'
  | 'priority-non-preemptive'

interface AlgorithmOption {
  id: SchedulingAlgorithmId
  label: string
  engineName: SchedulingAlgorithmName
}

interface SchedulingPageProps {
  loadedScenario?: SavedScenario | null
}

interface SchedulingScenarioInput {
  processes: ProcessInput[]
  timeQuantum: number
}

interface SchedulingComparisonRow {
  algorithm: string
  averageWaitingTime: number
  averageTurnaroundTime: number
  contextSwitches: number
  cpuUtilization: number
}

const algorithmOptions: readonly [AlgorithmOption, ...AlgorithmOption[]] = [
  { id: 'fcfs', label: 'FCFS', engineName: 'FCFS' },
  {
    id: 'sjf-non-preemptive',
    label: 'SJF Non-Preemptive',
    engineName: 'SJF Non-Preemptive',
  },
  {
    id: 'sjf-preemptive',
    label: 'SJF Preemptive / SRTF',
    engineName: 'SJF Preemptive',
  },
  { id: 'round-robin', label: 'Round Robin', engineName: 'Round Robin' },
  {
    id: 'priority-non-preemptive',
    label: 'Priority Non-Preemptive',
    engineName: 'Priority Non-Preemptive',
  },
]

const defaultSample = schedulingSampleScenarios[0]
const fallbackProcesses: ProcessInput[] = [
  { id: 'P1', arrivalTime: 0, burstTime: 4, priority: 1 },
]

export function SchedulingPage({ loadedScenario }: SchedulingPageProps) {
  const initialScenarioInput = getInitialSchedulingInput(loadedScenario)
  const [selectedAlgorithmId, setSelectedAlgorithmId] =
    useState<SchedulingAlgorithmId>(() =>
      getInitialSchedulingAlgorithmId(loadedScenario),
    )
  const [selectedSampleId, setSelectedSampleId] = useState(
    defaultSample?.id ?? '',
  )
  const [processes, setProcesses] = useState<ProcessInput[]>(() =>
    cloneProcesses(initialScenarioInput.processes),
  )
  const [timeQuantum, setTimeQuantum] = useState(
    initialScenarioInput.timeQuantum,
  )
  const [runError, setRunError] = useState<string | null>(null)
  const [comparisonRows, setComparisonRows] = useState<
    SchedulingComparisonRow[]
  >([])
  const simulation = useStepSimulation<
    SchedulingStepState,
    SchedulingFinalState,
    SchedulingAggregateMetrics,
    SchedulingStepMetadata,
    SchedulingResult
  >(null)

  const tutorial = useTutorial(schedulingTutorial)

  const selectedAlgorithm = getAlgorithmOption(selectedAlgorithmId)
  const isRoundRobin = selectedAlgorithmId === 'round-robin'
  const isPriorityScheduling = selectedAlgorithmId === 'priority-non-preemptive'

  const validation = useMemo(
    () =>
      validateSchedulingInput(processes, {
        requirePriority: isPriorityScheduling,
        requireTimeQuantum: isRoundRobin,
        timeQuantum,
      }),
    [isPriorityScheduling, isRoundRobin, processes, timeQuantum],
  )

  const currentStep = simulation.currentStep
  const visibleGanttChart = currentStep?.ganttChartSoFar ?? []
  const processMetricRows = useMemo(
    () => getProcessMetricRows(simulation.result),
    [simulation.result],
  )

  const updateProcess = (
    processIndex: number,
    nextProcess: ProcessInput,
  ): void => {
    setProcesses((currentProcesses) =>
      currentProcesses.map((process, index) =>
        index === processIndex ? nextProcess : process,
      ),
    )
    clearResult()
  }

  const addProcess = (): void => {
    setProcesses((currentProcesses) => [
      ...currentProcesses,
      {
        id: createNextProcessId(currentProcesses),
        arrivalTime: 0,
        burstTime: 1,
        priority: 1,
      },
    ])
    clearResult()
  }

  const removeProcess = (processIndex: number): void => {
    setProcesses((currentProcesses) =>
      currentProcesses.filter((_, index) => index !== processIndex),
    )
    clearResult()
  }

  const loadSelectedSample = (): void => {
    const sample =
      schedulingSampleScenarios.find(
        (scenario) => scenario.id === selectedSampleId,
      ) ?? defaultSample

    if (!sample) {
      return
    }

    setProcesses(cloneProcesses(sample.processes))
    setTimeQuantum(sample.timeQuantum)
    setRunError(null)
    simulation.setResult(null)
  }

  const runSimulation = (): void => {
    if (!validation.valid) {
      return
    }

    try {
      const result = runSelectedAlgorithm(
        selectedAlgorithmId,
        processes,
        timeQuantum,
      )
      simulation.setResult(result)
      setRunError(null)
    } catch (error) {
      setRunError(
        error instanceof Error
          ? error.message
          : 'Unable to run the selected scheduling simulation.',
      )
      simulation.setResult(null)
    }
  }

  const resetResult = (): void => {
    simulation.setResult(null)
    setRunError(null)
  }

  const runComparison = (): void => {
    if (!validation.valid) {
      return
    }

    setComparisonRows(
      algorithmOptions.map((option) => {
        const result = runSelectedAlgorithm(option.id, processes, timeQuantum)

        return {
          algorithm: option.label,
          averageWaitingTime: result.averageWaitingTime,
          averageTurnaroundTime: result.averageTurnaroundTime,
          contextSwitches: result.contextSwitches,
          cpuUtilization: result.cpuUtilization,
        }
      }),
    )
  }

  function clearResult(): void {
    simulation.setResult(null)
    setRunError(null)
    setComparisonRows([])
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="CPU Scheduling"
        title="CPU Scheduling Simulator"
        description="Run deterministic CPU scheduling algorithms, inspect each trace step, and compare per-process and aggregate metrics."
      />

      <div className="grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)] 2xl:grid-cols-[360px_minmax(0,1fr)_380px]">
        <Card className="space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-zinc-50">
              Simulation input
            </h2>
            <p className="mt-1 text-sm leading-6 text-zinc-400">
              Configure the algorithm and process list, then run the engine.
            </p>
          </div>

          <Select
            label="Algorithm"
            onChange={(event) => {
              setSelectedAlgorithmId(
                event.target.value as SchedulingAlgorithmId,
              )
              clearResult()
            }}
            options={algorithmOptions.map((option) => ({
              label: option.label,
              value: option.id,
            }))}
            value={selectedAlgorithmId}
            data-tutorial="algorithm-select"
          />

          {isRoundRobin ? (
            <Input
              label="Time quantum"
              min={0}
              onChange={(event) => {
                setTimeQuantum(coerceNonNegativeNumber(event.target.value))
                clearResult()
              }}
              type="number"
              value={timeQuantum}
            />
          ) : null}

          <div className="grid gap-3 sm:grid-cols-[1fr_auto] xl:grid-cols-1" data-tutorial="sample-scenarios">
            <Select
              label="Sample scenario"
              onChange={(event) => setSelectedSampleId(event.target.value)}
              options={schedulingSampleScenarios.map((scenario) => ({
                label: scenario.name,
                value: scenario.id,
              }))}
              value={selectedSampleId}
            />
            <Button
              className="self-end"
              onClick={loadSelectedSample}
              variant="secondary"
            >
              Load sample
            </Button>
          </div>

          <ProcessInputTable
            isPriorityScheduling={isPriorityScheduling}
            onRemoveProcess={removeProcess}
            onUpdateProcess={updateProcess}
            processes={processes}
            data-tutorial="process-input"
          />

          <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-1">
            <Button onClick={addProcess} variant="secondary">
              Add process
            </Button>
            <Button disabled={!validation.valid} onClick={runSimulation} data-tutorial="run-simulation">
              Run simulation
            </Button>
            <Button onClick={resetResult} variant="ghost">
              Reset
            </Button>
          </div>
          <Button
            disabled={!validation.valid}
            fullWidth
            onClick={runComparison}
            variant="secondary"
            data-tutorial="metrics-comparison"
          >
            Run comparison
          </Button>

          <ValidationMessages
            issues={validation.issues.map((issue) => issue.message)}
          />
          <ErrorMessage>{runError}</ErrorMessage>
        </Card>

        <div className="space-y-4">
          <Card className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-zinc-50">Timeline</h2>
                <p className="mt-1 text-sm text-zinc-400">
                  {simulation.result
                    ? `${selectedAlgorithm.label} generated ${simulation.totalSteps} trace steps.`
                    : 'Run a simulation to generate the Gantt chart.'}
                </p>
              </div>
              <Badge variant={simulation.result ? 'available' : 'neutral'}>
                {simulation.result ? selectedAlgorithm.engineName : 'Not run'}
              </Badge>
            </div>

            <GanttChart blocks={visibleGanttChart} data-tutorial="gantt-chart" />
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            <RuntimeCard
              label="Current time"
              value={currentStep ? formatNumber(currentStep.currentTime) : '0'}
            />
            <CpuCore
              runningProcess={currentStep?.runningProcess ?? null}
              currentTime={currentStep?.currentTime ?? 0}
            />
            <RuntimeCard
              label="Completed"
              value={
                currentStep
                  ? `${currentStep.completedProcesses.length}/${processes.length}`
                  : `0/${processes.length}`
              }
            />
          </div>

          <Card>
            <h2 className="text-lg font-semibold text-zinc-50">Queue</h2>
            <Queue processIds={currentStep?.readyQueue ?? []} />
          </Card>
        </div>

        <div className="space-y-4">
          <StepExplanationPanel step={simulation.currentStep} />
          <StepControls
            canGoNext={simulation.canGoNext}
            canGoPrevious={simulation.canGoPrevious}
            currentStepIndex={simulation.currentStepIndex}
            onNext={simulation.goNext}
            onPrevious={simulation.goPrevious}
            onReset={simulation.reset}
            status={simulation.status}
            totalSteps={simulation.totalSteps}
            data-tutorial="step-controls"
          />
        </div>
      </div>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-zinc-50">
            Simulation metrics
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Metrics are calculated from the completed schedule returned by the
            engine.
          </p>
        </div>

        <MetricSummary result={simulation.result} />

        <Table
          columns={processMetricColumns}
          emptyMessage="Run a simulation to view process metrics."
          getRowKey={(row) => row.processId}
          rows={processMetricRows}
        />
        <Card>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-zinc-50">
                Algorithm comparison
              </h3>
              <p className="mt-1 text-sm text-zinc-400">
                Compare all CPU scheduling policies on the current input.
              </p>
            </div>
            <Button
              disabled={!validation.valid}
              onClick={runComparison}
              variant="secondary"
            >
              Run comparison
            </Button>
          </div>
          <Table
            columns={comparisonColumns}
            emptyMessage="Run comparison to view algorithm results."
            getRowKey={(row) => row.algorithm}
            rows={comparisonRows}
          />
        </Card>
        <SimulationActions
          algorithm={selectedAlgorithmId}
          csvColumns={schedulingCsvColumns}
          csvRows={processMetricRows}
          input={{ processes, timeQuantum }}
          inputSummary={`${processes.length} processes, quantum ${timeQuantum}`}
          moduleType="scheduling"
          result={simulation.result}
          resultSummary={
            simulation.result
              ? `Average waiting ${formatNumber(simulation.result.averageWaitingTime)}, CPU utilization ${formatNumber(simulation.result.cpuUtilization)}%`
              : 'No result yet'
          }
          stepExplanations={
            simulation.result?.steps.map((step) => step.explanation) ?? []
          }
          title="CPU scheduling scenario"
        />
      </section>
      <TutorialOverlay
        step={tutorial.currentStep}
        currentStepIndex={tutorial.currentStepIndex}
        totalSteps={tutorial.totalSteps}
        onNext={tutorial.nextStep}
        onPrevious={tutorial.previousStep}
        onSkip={tutorial.skipTutorial}
        onClose={tutorial.skipTutorial}
        canGoPrevious={tutorial.currentStepIndex > 0}
      />
    </div>
  )
}

interface ProcessInputTableProps {
  processes: readonly ProcessInput[]
  isPriorityScheduling: boolean
  onUpdateProcess: (processIndex: number, process: ProcessInput) => void
  onRemoveProcess: (processIndex: number) => void
}

function ProcessInputTable({
  processes,
  isPriorityScheduling,
  onUpdateProcess,
  onRemoveProcess,
}: ProcessInputTableProps) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-zinc-200">Processes</h3>
        <span className="text-xs text-zinc-500">{processes.length} total</span>
      </div>
      <div className="overflow-x-auto rounded-[24px] border border-white/10 bg-[#101210]">
        <table className="min-w-full divide-y divide-white/10 text-sm">
          <thead className="bg-white/[0.05] text-[#d8dccf]">
            <tr>
              <th className="px-3 py-2 text-left font-medium">ID</th>
              <th className="px-3 py-2 text-left font-medium">Arrival</th>
              <th className="px-3 py-2 text-left font-medium">Burst</th>
              {isPriorityScheduling ? (
                <th className="px-3 py-2 text-left font-medium">Priority</th>
              ) : null}
              <th className="px-3 py-2 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/8">
            {processes.map((process, index) => (
              <tr key={index}>
                <td className="px-3 py-2">
                  <input
                    aria-label={`Process ${index + 1} ID`}
                    className={inputCellClassName}
                    onChange={(event) =>
                      onUpdateProcess(index, {
                        ...process,
                        id: event.target.value,
                      })
                    }
                    value={process.id}
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    aria-label={`${process.id || `Process ${index + 1}`} arrival time`}
                    className={inputCellClassName}
                    min={0}
                    onChange={(event) =>
                      onUpdateProcess(index, {
                        ...process,
                        arrivalTime: coerceNonNegativeNumber(
                          event.target.value,
                        ),
                      })
                    }
                    type="number"
                    value={process.arrivalTime}
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    aria-label={`${process.id || `Process ${index + 1}`} burst time`}
                    className={inputCellClassName}
                    min={0}
                    onChange={(event) =>
                      onUpdateProcess(index, {
                        ...process,
                        burstTime: coerceNonNegativeNumber(event.target.value),
                      })
                    }
                    type="number"
                    value={process.burstTime}
                  />
                </td>
                {isPriorityScheduling ? (
                  <td className="px-3 py-2">
                    <input
                      aria-label={`${process.id || `Process ${index + 1}`} priority`}
                      className={inputCellClassName}
                      min={0}
                      onChange={(event) =>
                        onUpdateProcess(index, {
                          ...process,
                          priority: coerceNonNegativeNumber(event.target.value),
                        })
                      }
                      type="number"
                      value={process.priority ?? 0}
                    />
                  </td>
                ) : null}
                <td className="px-3 py-2 text-right">
                  <Button
                    disabled={processes.length <= 1}
                    onClick={() => onRemoveProcess(index)}
                    size="sm"
                    variant="ghost"
                  >
                    Remove
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function GanttChart({ blocks }: { blocks: readonly ScheduleBlock[] }) {
  if (blocks.length === 0) {
    return (
      <div className="flex min-h-40 items-center justify-center rounded-[24px] border border-dashed border-white/10 bg-[#101210] px-6 text-center text-sm text-[#858a7d]">
        Gantt chart will appear after running a simulation.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-[24px] border border-white/10 bg-[#101210] p-4">
      <div className="flex min-w-max items-stretch">
        {blocks.map((block, index) => (
          <div
            className={classNames(
              'group relative mr-2 flex h-24 flex-col justify-between rounded-[22px] px-4 py-3 last:mr-0 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:z-10',
              block.processId === IDLE_PROCESS_ID
                ? 'bg-white/[0.06] text-[#858a7d] border border-dashed border-white/10'
                : getProcessBlockClass(block.processId),
              index === blocks.length - 1 && 'animate-fade-in',
            )}
            key={`${block.processId}-${block.startTime}-${index}`}
            style={{ width: `${Math.max(block.duration * 72, 88)}px` }}
          >
            <div className="truncate text-sm font-semibold">
              {block.processId === IDLE_PROCESS_ID ? 'Idle' : block.processId}
            </div>
            <div className="text-xs opacity-80">
              {formatNumber(block.duration)} unit
              {block.duration === 1 ? '' : 's'}
            </div>
            <div className="absolute -bottom-6 left-0 text-xs text-[#858a7d]">
              {formatNumber(block.startTime)}
            </div>
            {index === blocks.length - 1 ? (
              <div className="absolute -bottom-6 right-0 text-xs text-[#858a7d]">
                {formatNumber(block.endTime)}
              </div>
            ) : null}

            <div className="absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-[16px] border border-white/10 bg-[#050605] px-3 py-2 text-xs text-[#f6f7ee] opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 pointer-events-none">
              <div className="font-semibold">{block.processId === IDLE_PROCESS_ID ? 'Idle' : block.processId}</div>
              <div className="text-[#858a7d] mt-0.5">Start: {formatNumber(block.startTime)}</div>
              <div className="text-[#858a7d]">End: {formatNumber(block.endTime)}</div>
              <div className="text-[#858a7d]">Duration: {formatNumber(block.duration)} units</div>
            </div>
          </div>
        ))}
      </div>
      <div className="h-7" />
    </div>
  )
}

function CpuCore({
  runningProcess,
  currentTime,
}: {
  runningProcess: string | null
  currentTime: number
}) {
  const isRunning = runningProcess !== null && runningProcess !== undefined

  return (
    <Card className="p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#858a7d]">
        CPU Core
      </p>
      <div className="mt-2 flex items-center gap-3">
        <div
          className={classNames(
            'flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300',
            isRunning
              ? 'border-[#dfff5f] bg-[#dfff5f]/15'
              : 'border-white/10 bg-white/[0.07]',
          )}
        >
          <svg
            className={classNames(
              'h-6 w-6 transition-colors duration-300',
              isRunning ? 'text-[#dfff5f]' : 'text-[#858a7d]',
            )}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 14.25h13.5m-13.5 0a3 3 0 01-3-3m3 3a3 3 0 100 6h13.5a3 3 0 100-6m-16.5-3a3 3 0 013-3h13.5a3 3 0 013 3m-19.5 0a4.5 4.5 0 01.9-2.613L7.5 8.25a6 6 0 00-2.25 2.25" />
          </svg>
        </div>
        <div className="min-w-0">
          <p className="text-lg font-semibold text-[#f6f7ee] truncate">
            {isRunning ? runningProcess : 'Idle'}
          </p>
          <p className="text-xs text-[#858a7d]">
            {isRunning ? `Running @ t=${formatNumber(currentTime)}` : 'No process'}
          </p>
        </div>
      </div>
    </Card>
  )
}

function Queue({ processIds }: { processIds: readonly string[] }) {
  if (processIds.length === 0) {
    return (
      <div className="mt-3 flex items-center gap-2 rounded-[18px] border border-dashed border-white/10 bg-[#101210] px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.07]">
          <span className="text-xs font-bold text-[#858a7d]">0</span>
        </div>
        <p className="text-sm text-[#858a7d]">Queue empty</p>
      </div>
    )
  }

  return (
    <div className="mt-3 flex items-center gap-1 overflow-x-auto pb-1">
      {processIds.map((processId, index) => (
        <div key={processId} className="flex items-center gap-1">
          {index > 0 ? (
            <svg className="h-4 w-4 shrink-0 text-[#858a7d]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          ) : null}
          <div className="flex items-center gap-2 rounded-full border border-[#dfff5f]/35 bg-[#dfff5f]/12 px-3 py-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#dfff5f]/20 text-xs font-bold text-[#dfff5f]">
              {index + 1}
            </span>
            <span className="text-sm font-semibold text-[#dfff5f]">{processId}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

function RuntimeCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#858a7d]">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold text-[#f6f7ee]">{value}</p>
    </Card>
  )
}

function MetricSummary({ result }: { result: SchedulingResult | null }) {
  const metrics = result
    ? [
        {
          label: 'Avg waiting',
          value: formatNumber(result.averageWaitingTime),
        },
        {
          label: 'Avg turnaround',
          value: formatNumber(result.averageTurnaroundTime),
        },
        {
          label: 'Avg response',
          value: formatNumber(result.averageResponseTime),
        },
        {
          label: 'CPU utilization',
          value: `${formatNumber(result.cpuUtilization)}%`,
        },
        {
          label: 'Throughput',
          value: formatNumber(result.throughput),
        },
        {
          label: 'Context switches',
          value: String(result.contextSwitches),
        },
      ]
    : []

  if (!result) {
    return (
      <div className="rounded-[24px] border border-dashed border-white/10 bg-[#101210] px-5 py-6 text-sm text-[#858a7d]">
        Run a simulation to view average metrics.
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {metrics.map((metric) => (
        <Card className="p-4" key={metric.label}>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#858a7d]">
            {metric.label}
          </p>
          <p className="mt-2 text-xl font-semibold text-[#f6f7ee]">
            {metric.value}
          </p>
        </Card>
      ))}
    </div>
  )
}

function ValidationMessages({ issues }: { issues: readonly string[] }) {
  if (issues.length === 0) {
    return null
  }

  return (
    <div className="rounded-[18px] border border-[#ff9d22]/30 bg-[#ff9d22]/10 px-3 py-2 text-sm text-[#ffbc57]">
      <p className="font-medium">Fix these inputs before running:</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {issues.map((issue) => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
    </div>
  )
}

const processMetricColumns: Array<TableColumn<ProcessSchedulingMetrics>> = [
  {
    key: 'processId',
    header: 'Process',
    render: (row) => row.processId,
  },
  {
    key: 'arrivalTime',
    header: 'Arrival',
    render: (row) => formatNumber(row.arrivalTime),
    align: 'right',
  },
  {
    key: 'burstTime',
    header: 'Burst',
    render: (row) => formatNumber(row.burstTime),
    align: 'right',
  },
  {
    key: 'firstStartTime',
    header: 'First start',
    render: (row) => formatNumber(row.firstStartTime),
    align: 'right',
  },
  {
    key: 'completionTime',
    header: 'Completion',
    render: (row) => formatNumber(row.completionTime),
    align: 'right',
  },
  {
    key: 'waitingTime',
    header: 'Waiting',
    render: (row) => formatNumber(row.waitingTime),
    align: 'right',
  },
  {
    key: 'turnaroundTime',
    header: 'Turnaround',
    render: (row) => formatNumber(row.turnaroundTime),
    align: 'right',
  },
  {
    key: 'responseTime',
    header: 'Response',
    render: (row) => formatNumber(row.responseTime),
    align: 'right',
  },
]

const comparisonColumns: Array<TableColumn<SchedulingComparisonRow>> = [
  { key: 'algorithm', header: 'Algorithm', render: (row) => row.algorithm },
  {
    key: 'waiting',
    header: 'Avg waiting',
    render: (row) => formatNumber(row.averageWaitingTime),
    align: 'right',
  },
  {
    key: 'turnaround',
    header: 'Avg turnaround',
    render: (row) => formatNumber(row.averageTurnaroundTime),
    align: 'right',
  },
  {
    key: 'switches',
    header: 'Context switches',
    render: (row) => row.contextSwitches,
    align: 'right',
  },
  {
    key: 'utilization',
    header: 'CPU utilization',
    render: (row) => `${formatNumber(row.cpuUtilization)}%`,
    align: 'right',
  },
]

const schedulingCsvColumns = [
  {
    header: 'Process',
    value: (row: ProcessSchedulingMetrics) => row.processId,
  },
  {
    header: 'Arrival',
    value: (row: ProcessSchedulingMetrics) => row.arrivalTime,
  },
  { header: 'Burst', value: (row: ProcessSchedulingMetrics) => row.burstTime },
  {
    header: 'Completion',
    value: (row: ProcessSchedulingMetrics) => row.completionTime,
  },
  {
    header: 'Waiting',
    value: (row: ProcessSchedulingMetrics) => row.waitingTime,
  },
  {
    header: 'Turnaround',
    value: (row: ProcessSchedulingMetrics) => row.turnaroundTime,
  },
  {
    header: 'Response',
    value: (row: ProcessSchedulingMetrics) => row.responseTime,
  },
]

const inputCellClassName =
  'h-10 w-24 rounded-[16px] border border-white/10 bg-[#090a09] px-3 text-sm font-medium text-[#f6f7ee] outline-none focus:border-[#dfff5f]/70 focus:ring-2 focus:ring-[#dfff5f]/15'

function runSelectedAlgorithm(
  algorithmId: SchedulingAlgorithmId,
  processes: readonly ProcessInput[],
  timeQuantum: number,
): SchedulingResult {
  switch (algorithmId) {
    case 'fcfs':
      return runFcfsScheduling(processes)
    case 'sjf-non-preemptive':
      return runSjfNonPreemptiveScheduling(processes)
    case 'sjf-preemptive':
      return runSjfPreemptiveScheduling(processes)
    case 'round-robin':
      return runRoundRobinScheduling(processes, { timeQuantum })
    case 'priority-non-preemptive':
      return runPriorityNonPreemptiveScheduling(processes)
  }
}

function getAlgorithmOption(
  algorithmId: SchedulingAlgorithmId,
): AlgorithmOption {
  return (
    algorithmOptions.find((option) => option.id === algorithmId) ??
    algorithmOptions[0]
  )
}

function getInitialSchedulingAlgorithmId(
  loadedScenario: SavedScenario | null | undefined,
): SchedulingAlgorithmId {
  if (loadedScenario?.moduleType !== 'scheduling') {
    return 'fcfs'
  }

  return (
    algorithmOptions.find((option) => option.id === loadedScenario.algorithm)
      ?.id ?? 'fcfs'
  )
}

function getInitialSchedulingInput(
  loadedScenario: SavedScenario | null | undefined,
): SchedulingScenarioInput {
  if (loadedScenario?.moduleType === 'scheduling') {
    const scenarioInput = loadedScenario.input as SchedulingScenarioInput

    return {
      processes: cloneProcesses(scenarioInput.processes),
      timeQuantum: scenarioInput.timeQuantum,
    }
  }

  return {
    processes: cloneProcesses(defaultSample?.processes ?? fallbackProcesses),
    timeQuantum: defaultSample?.timeQuantum ?? 2,
  }
}

function cloneProcesses(processes: readonly ProcessInput[]): ProcessInput[] {
  return processes.map((process) => ({ ...process }))
}

function createNextProcessId(processes: readonly ProcessInput[]): string {
  let nextIndex = processes.length + 1

  while (processes.some((process) => process.id === `P${nextIndex}`)) {
    nextIndex += 1
  }

  return `P${nextIndex}`
}

function coerceNonNegativeNumber(value: string): number {
  const parsedValue = Number(value)

  if (!Number.isFinite(parsedValue)) {
    return 0
  }

  return Math.max(0, parsedValue)
}

function getProcessMetricRows(
  result: SchedulingResult | null,
): ProcessSchedulingMetrics[] {
  if (!result) {
    return []
  }

  return Object.values(result.processMetrics).sort((left, right) =>
    left.processId.localeCompare(right.processId),
  )
}

function getProcessBlockClass(processId: string): string {
  const palette = [
    'bg-[#dfff5f] text-[#050605]',
    'bg-[#ff9d22] text-[#050605]',
    'bg-[#a66cff] text-[#f6f7ee]',
    'bg-[#f6f7ee] text-[#050605]',
    'bg-[#79ffbe] text-[#050605]',
    'bg-[#caa3ff] text-[#050605]',
    'bg-[#ff6b5f] text-[#f6f7ee]',
    'bg-[#60d0ff] text-[#050605]',
  ]
  const hash = Array.from(processId).reduce(
    (total, character) => total + character.charCodeAt(0),
    0,
  )

  return palette[hash % palette.length]!
}

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2)
}
