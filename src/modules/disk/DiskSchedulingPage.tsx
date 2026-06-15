import { useMemo, useState } from 'react'
import { Button } from '../../components/common/Button'
import { Card } from '../../components/common/Card'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import { Input } from '../../components/common/Input'
import { SectionHeader } from '../../components/common/SectionHeader'
import { Select } from '../../components/common/Select'
import { SimulationActions } from '../../components/common/SimulationActions'
import { Table, type TableColumn } from '../../components/common/Table'
import { StepControls } from '../../components/visualizers/StepControls'
import { useTutorial } from '../../core/hooks/useTutorial'
import { TutorialOverlay } from '../../components/common/TutorialOverlay'
import type { SavedScenario } from '../../core/storage/scenarioStorage'
import { classNames } from '../../core/utils/classNames'
import { diskSchedulingSamples } from '../../data/examples/diskExamples'
import { diskTutorial } from '../../data/tutorials/diskTutorial'
import {
  runClookDiskScheduling,
  runCscanDiskScheduling,
  runFcfsDiskScheduling,
  runLookDiskScheduling,
  runScanDiskScheduling,
  runSstfDiskScheduling,
  validateDiskSchedulingInput,
  type DiskDirection,
  type DiskSchedulingAlgorithmName,
  type DiskSchedulingInput,
  type DiskSchedulingResult,
  type DiskSchedulingStep,
} from './core'

type DiskAlgorithmId = 'fcfs' | 'sstf' | 'scan' | 'cscan' | 'look' | 'clook'

interface DiskAlgorithmOption {
  id: DiskAlgorithmId
  label: string
  engineName: DiskSchedulingAlgorithmName
  needsDirection: boolean
}

interface DiskComparisonRow {
  algorithmName: DiskSchedulingAlgorithmName
  totalHeadMovement: number
  averageSeekLength: number
}

interface DiskSchedulingPageProps {
  loadedScenario?: SavedScenario | null
}

interface DiskScenarioInput {
  requests: number[]
  initialHead: number
  diskStart: number
  diskEnd: number
  direction: DiskDirection
}

const diskAlgorithmOptions: readonly [
  DiskAlgorithmOption,
  ...DiskAlgorithmOption[],
] = [
  { id: 'fcfs', label: 'FCFS', engineName: 'FCFS', needsDirection: false },
  { id: 'sstf', label: 'SSTF', engineName: 'SSTF', needsDirection: false },
  { id: 'scan', label: 'SCAN', engineName: 'SCAN', needsDirection: true },
  { id: 'cscan', label: 'C-SCAN', engineName: 'C-SCAN', needsDirection: true },
  { id: 'look', label: 'LOOK', engineName: 'LOOK', needsDirection: true },
  { id: 'clook', label: 'C-LOOK', engineName: 'C-LOOK', needsDirection: true },
]

const defaultSample = diskSchedulingSamples[0]

export function DiskSchedulingPage({
  loadedScenario,
}: DiskSchedulingPageProps) {
  const initialScenarioInput = getInitialDiskScenarioInput(loadedScenario)
  const [selectedAlgorithmId, setSelectedAlgorithmId] =
    useState<DiskAlgorithmId>(() => getInitialDiskAlgorithmId(loadedScenario))
  const [selectedSampleId, setSelectedSampleId] = useState(
    defaultSample?.id ?? '',
  )
  const [requestInput, setRequestInput] = useState(() =>
    formatNumberList(initialScenarioInput.requests),
  )
  const [initialHead, setInitialHead] = useState(
    initialScenarioInput.initialHead,
  )
  const [diskStart, setDiskStart] = useState(initialScenarioInput.diskStart)
  const [diskEnd, setDiskEnd] = useState(initialScenarioInput.diskEnd)
  const [direction, setDirection] = useState<DiskDirection>(
    initialScenarioInput.direction,
  )
  const [result, setResult] = useState<DiskSchedulingResult | null>(null)
  const [comparisonRows, setComparisonRows] = useState<DiskComparisonRow[]>([])
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [runError, setRunError] = useState<string | null>(null)

  const selectedAlgorithm = getAlgorithmOption(selectedAlgorithmId)
  const parsedRequests = useMemo(
    () => parseNumberList(requestInput),
    [requestInput],
  )
  const input = useMemo<DiskSchedulingInput>(
    () => ({
      requests: parsedRequests.values,
      initialHead,
      diskStart,
      diskEnd,
      direction,
    }),
    [direction, diskEnd, diskStart, initialHead, parsedRequests.values],
  )
  const validation = useMemo(() => {
    if (parsedRequests.errors.length > 0) {
      return {
        valid: false,
        issues: parsedRequests.errors.map((message, index) => ({
          field: `requests.${index}`,
          message,
        })),
      }
    }

    return validateDiskSchedulingInput(input)
  }, [input, parsedRequests.errors])

  const tutorial = useTutorial(diskTutorial)

  const currentStep = result?.steps[currentStepIndex] ?? null
  const servicedRequests = result
    ? result.steps
        .slice(0, currentStepIndex + 1)
        .map((step) => step.servicedRequest)
        .filter((request): request is number => request !== null)
    : []

  const runSimulation = (): void => {
    if (!validation.valid) {
      return
    }

    try {
      const nextResult = runSelectedDiskAlgorithm(selectedAlgorithmId, input)
      setResult(nextResult)
      setCurrentStepIndex(0)
      setRunError(null)
    } catch (error) {
      setResult(null)
      setRunError(
        error instanceof Error
          ? error.message
          : 'Unable to run disk scheduling simulation.',
      )
    }
  }

  const runComparison = (): void => {
    if (!validation.valid) {
      return
    }

    setComparisonRows(
      diskAlgorithmOptions.map((option) => {
        const algorithmResult = runSelectedDiskAlgorithm(option.id, input)

        return {
          algorithmName: algorithmResult.algorithmName,
          totalHeadMovement: algorithmResult.totalHeadMovement,
          averageSeekLength: algorithmResult.averageSeekLength,
        }
      }),
    )
  }

  const loadSample = (): void => {
    const sample =
      diskSchedulingSamples.find((item) => item.id === selectedSampleId) ??
      defaultSample

    if (!sample) {
      return
    }

    setRequestInput(formatNumberList(sample.input.requests))
    setInitialHead(sample.input.initialHead)
    setDiskStart(sample.input.diskStart)
    setDiskEnd(sample.input.diskEnd)
    setDirection(sample.input.direction)
    clearResult()
  }

  function clearResult(): void {
    setResult(null)
    setComparisonRows([])
    setCurrentStepIndex(0)
    setRunError(null)
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Disk Scheduling"
        title="Disk Scheduling Simulator"
        description="Trace disk head movement, service order, and seek cost across classic disk scheduling algorithms."
      />

      <div className="grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)] 2xl:grid-cols-[360px_minmax(0,1fr)_360px]">
        <Card className="space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-zinc-50">
              Simulation input
            </h2>
            <p className="mt-1 text-sm leading-6 text-zinc-400">
              Use comma-separated cylinder requests.
            </p>
          </div>

          <Select
            label="Algorithm"
            onChange={(event) => {
              setSelectedAlgorithmId(event.target.value as DiskAlgorithmId)
              clearResult()
            }}
            options={diskAlgorithmOptions.map((option) => ({
              label: option.label,
              value: option.id,
            }))}
            value={selectedAlgorithmId}
            data-tutorial="algorithm-select"
          />

          <label className="block" data-tutorial="request-queue">
            <span className="mb-2 block text-sm font-medium text-zinc-200">
              Request queue
            </span>
            <textarea
              className="min-h-24 w-full resize-y rounded-[18px] border border-white/10 bg-[#090a09] px-4 py-3 text-sm font-medium leading-6 text-[#f6f7ee] outline-none placeholder:text-[#62675e] focus:border-[#dfff5f]/70 focus:ring-2 focus:ring-[#dfff5f]/15"
              onChange={(event) => {
                setRequestInput(event.target.value)
                clearResult()
              }}
              value={requestInput}
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2" data-tutorial="disk-params">
            <Input
              label="Initial head"
              min={0}
              onChange={(event) => {
                setInitialHead(coerceNonNegativeInteger(event.target.value))
                clearResult()
              }}
              type="number"
              value={initialHead}
            />
            <Input
              label="Disk start"
              min={0}
              onChange={(event) => {
                setDiskStart(coerceNonNegativeInteger(event.target.value))
                clearResult()
              }}
              type="number"
              value={diskStart}
            />
            <Input
              label="Disk end"
              min={0}
              onChange={(event) => {
                setDiskEnd(coerceNonNegativeInteger(event.target.value))
                clearResult()
              }}
              type="number"
              value={diskEnd}
            />
            {selectedAlgorithm.needsDirection ? (
              <Select
                label="Direction"
                onChange={(event) => {
                  setDirection(event.target.value as DiskDirection)
                  clearResult()
                }}
                options={[
                  { label: 'Left', value: 'left' },
                  { label: 'Right', value: 'right' },
                ]}
                value={direction}
              />
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto] xl:grid-cols-1" data-tutorial="sample-scenarios">
            <Select
              label="Sample"
              onChange={(event) => setSelectedSampleId(event.target.value)}
              options={diskSchedulingSamples.map((sample) => ({
                label: sample.name,
                value: sample.id,
              }))}
              value={selectedSampleId}
            />
            <Button
              className="self-end"
              onClick={loadSample}
              variant="secondary"
            >
              Load sample
            </Button>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            <Button disabled={!validation.valid} onClick={runSimulation} data-tutorial="run-simulation">
              Run simulation
            </Button>
            <Button onClick={clearResult} variant="ghost">
              Reset
            </Button>
          </div>
          <Button
            disabled={!validation.valid}
            fullWidth
            onClick={runComparison}
            variant="secondary"
          >
            Run comparison
          </Button>
          <ValidationMessages
            messages={validation.issues.map((issue) => issue.message)}
          />
          <ErrorMessage>{runError}</ErrorMessage>
        </Card>

        <div className="space-y-4">
          <DiskLineVisualization
            currentHead={currentStep?.headAfter ?? initialHead}
            diskEnd={diskEnd}
            diskStart={diskStart}
            initialHead={initialHead}
            requests={parsedRequests.values}
            servicedRequests={servicedRequests}
            data-tutorial="disk-line"
          />
          <div className="grid gap-4 md:grid-cols-2">
            <RuntimeCard
              label="Current head"
              value={String(currentStep?.headAfter ?? initialHead)}
            />
            <RuntimeCard
              label="Current movement"
              value={String(currentStep?.movement ?? 0)}
            />
          </div>
          <Card data-tutorial="service-order">
            <h2 className="text-lg font-semibold text-zinc-50">
              Service order
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {(result?.serviceOrder ?? []).map((request, index) => (
                <span
                  className={classNames(
                    'rounded-full border px-3 py-2 text-sm font-semibold',
                    index <= servicedRequests.length - 1
                      ? 'border-[#dfff5f]/45 bg-[#dfff5f]/15 text-[#dfff5f]'
                      : 'border-white/10 bg-[#101210] text-[#d8dccf]',
                  )}
                  key={`${request}-${index}`}
                >
                  {index + 1}. {request}
                </span>
              ))}
              {!result ? (
                  <p className="text-sm text-[#858a7d]">
                  Run a simulation to view service order.
                </p>
              ) : null}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <StepControls
            canGoNext={
              result ? currentStepIndex < result.steps.length - 1 : false
            }
            canGoPrevious={result ? currentStepIndex > 0 : false}
            currentStepIndex={result ? currentStepIndex : -1}
            onNext={() =>
              setCurrentStepIndex((index) =>
                result ? Math.min(index + 1, result.steps.length - 1) : index,
              )
            }
            onPrevious={() =>
              setCurrentStepIndex((index) => Math.max(index - 1, 0))
            }
            onReset={() => setCurrentStepIndex(0)}
            status={
              result
                ? currentStepIndex === result.steps.length - 1
                  ? 'completed'
                  : 'running'
                : 'idle'
            }
            totalSteps={result?.steps.length ?? 0}
            data-tutorial="step-through"
          />
          <DiskStepPanel step={currentStep} />
        </div>
      </div>

      <section className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <RuntimeCard
            label="Total head movement"
            value={String(result?.totalHeadMovement ?? 0)}
          />
          <RuntimeCard
            label="Average seek length"
            value={formatNumber(result?.averageSeekLength ?? 0)}
          />
        </div>
        <Table
          columns={stepColumns}
          emptyMessage="Run a simulation to view disk steps."
          getRowKey={(row) => String(row.stepNumber)}
          rows={result ? [...result.steps] : []}
        />
        <Card>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-zinc-50">
                Algorithm comparison
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Compare total movement and average seek length.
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
            getRowKey={(row) => row.algorithmName}
            rows={comparisonRows}
          />
        </Card>
        <SimulationActions
          algorithm={selectedAlgorithmId}
          csvColumns={stepCsvColumns}
          csvRows={result ? result.steps : []}
          input={input}
          inputSummary={`${input.requests.length} requests, head ${input.initialHead}, range ${input.diskStart}-${input.diskEnd}`}
          moduleType="disk"
          result={result}
          resultSummary={
            result
              ? `Movement ${result.totalHeadMovement}, average seek ${formatNumber(result.averageSeekLength)}`
              : 'No result yet'
          }
          stepExplanations={result?.steps.map((step) => step.explanation) ?? []}
          title="Disk scheduling scenario"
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

function DiskLineVisualization({
  diskStart,
  diskEnd,
  requests,
  initialHead,
  currentHead,
  servicedRequests,
}: {
  diskStart: number
  diskEnd: number
  requests: readonly number[]
  initialHead: number
  currentHead: number
  servicedRequests: readonly number[]
}) {
  const range = Math.max(1, diskEnd - diskStart)

  return (
    <Card>
      <h2 className="text-lg font-semibold text-zinc-50">Disk line</h2>
      <div className="mt-8 h-24 min-w-full overflow-x-auto">
        <div className="relative h-16 min-w-[640px] border-t border-white/15">
          <Marker
            label="Start"
            leftPercent={0}
            tone="muted"
            value={diskStart}
          />
          <Marker label="End" leftPercent={100} tone="muted" value={diskEnd} />
          <Marker
            label="Initial"
            leftPercent={toPercent(initialHead, diskStart, range)}
            tone="initial"
            value={initialHead}
          />
          <Marker
            label="Head"
            leftPercent={toPercent(currentHead, diskStart, range)}
            tone="current"
            value={currentHead}
          />
          {requests.map((request, index) => (
            <Marker
              key={`${request}-${index}`}
              label={
                servicedRequests.includes(request) ? 'Serviced' : 'Request'
              }
              leftPercent={toPercent(request, diskStart, range)}
              tone={servicedRequests.includes(request) ? 'serviced' : 'request'}
              value={request}
            />
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {servicedRequests.map((request, index) => (
          <span
            className="rounded-full border border-[#dfff5f]/40 bg-[#dfff5f]/15 px-3 py-2 text-sm font-semibold text-[#dfff5f]"
            key={`${request}-${index}`}
          >
            {index + 1}: {request}
          </span>
        ))}
      </div>
    </Card>
  )
}

function Marker({
  leftPercent,
  label,
  value,
  tone,
}: {
  leftPercent: number
  label: string
  value: number
  tone: 'muted' | 'request' | 'serviced' | 'initial' | 'current'
}) {
  const toneClass = {
    muted: 'bg-[#858a7d]',
    request: 'bg-[#a66cff]',
    serviced: 'bg-[#dfff5f]',
    initial: 'bg-[#ff9d22]',
    current: 'bg-[#f6f7ee]',
  }[tone]

  return (
    <div
      className="absolute top-0 -translate-x-1/2"
      style={{ left: `${leftPercent}%` }}
    >
      <div className={classNames('h-5 w-1.5 rounded-full', toneClass)} />
      <div className="mt-1 whitespace-nowrap text-xs text-[#aeb4a8]">
        {label} {value}
      </div>
    </div>
  )
}

function DiskStepPanel({ step }: { step: DiskSchedulingStep | null }) {
  if (!step) {
    return (
      <Card>
        <h2 className="text-lg font-semibold text-zinc-50">Step explanation</h2>
        <p className="mt-3 text-sm leading-6 text-zinc-500">
          Run a simulation to inspect head movement decisions.
        </p>
      </Card>
    )
  }

  return (
    <Card>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#dfff5f]">
        Step {step.stepNumber}
      </p>
      <h2 className="mt-2 text-lg font-semibold text-zinc-50">
        {step.servicedRequest === null
          ? 'Boundary movement'
          : `Service ${step.servicedRequest}`}
      </h2>
      <p className="mt-3 text-sm leading-6 text-zinc-400">{step.explanation}</p>
      <div className="mt-4 grid gap-3">
        <RuntimeFact
          label="Head move"
          value={`${step.headBefore} -> ${step.headAfter}`}
        />
        <RuntimeFact label="Movement" value={String(step.movement)} />
      </div>
    </Card>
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

function RuntimeFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[18px] border border-white/10 bg-[#101210] px-3 py-2">
      <p className="text-xs uppercase tracking-[0.16em] text-[#858a7d]">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-[#f6f7ee]">{value}</p>
    </div>
  )
}

function ValidationMessages({ messages }: { messages: readonly string[] }) {
  if (messages.length === 0) {
    return null
  }

  return (
    <div className="rounded-[18px] border border-[#ff9d22]/30 bg-[#ff9d22]/10 px-3 py-2 text-sm text-[#ffbc57]">
      <p className="font-medium">Fix these inputs:</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {messages.map((message, index) => (
          <li key={`${message}-${index}`}>{message}</li>
        ))}
      </ul>
    </div>
  )
}

const stepColumns: Array<TableColumn<DiskSchedulingStep>> = [
  { key: 'step', header: 'Step', render: (row) => row.stepNumber },
  { key: 'from', header: 'Head before', render: (row) => row.headBefore },
  { key: 'to', header: 'Head after', render: (row) => row.headAfter },
  {
    key: 'request',
    header: 'Serviced',
    render: (row) => row.servicedRequest ?? 'Boundary',
  },
  { key: 'movement', header: 'Movement', render: (row) => row.movement },
]

const comparisonColumns: Array<TableColumn<DiskComparisonRow>> = [
  { key: 'algorithm', header: 'Algorithm', render: (row) => row.algorithmName },
  {
    key: 'movement',
    header: 'Total movement',
    render: (row) => row.totalHeadMovement,
    align: 'right',
  },
  {
    key: 'average',
    header: 'Average seek',
    render: (row) => formatNumber(row.averageSeekLength),
    align: 'right',
  },
]

const stepCsvColumns = [
  { header: 'Step', value: (row: DiskSchedulingStep) => row.stepNumber },
  { header: 'Head Before', value: (row: DiskSchedulingStep) => row.headBefore },
  { header: 'Head After', value: (row: DiskSchedulingStep) => row.headAfter },
  {
    header: 'Serviced Request',
    value: (row: DiskSchedulingStep) => row.servicedRequest ?? '',
  },
  { header: 'Movement', value: (row: DiskSchedulingStep) => row.movement },
  {
    header: 'Explanation',
    value: (row: DiskSchedulingStep) => row.explanation,
  },
]

function runSelectedDiskAlgorithm(
  algorithmId: DiskAlgorithmId,
  input: DiskSchedulingInput,
): DiskSchedulingResult {
  switch (algorithmId) {
    case 'fcfs':
      return runFcfsDiskScheduling(input)
    case 'sstf':
      return runSstfDiskScheduling(input)
    case 'scan':
      return runScanDiskScheduling(input)
    case 'cscan':
      return runCscanDiskScheduling(input)
    case 'look':
      return runLookDiskScheduling(input)
    case 'clook':
      return runClookDiskScheduling(input)
  }
}

function getAlgorithmOption(algorithmId: DiskAlgorithmId): DiskAlgorithmOption {
  return (
    diskAlgorithmOptions.find((option) => option.id === algorithmId) ??
    diskAlgorithmOptions[0]
  )
}

function getInitialDiskAlgorithmId(
  loadedScenario: SavedScenario | null | undefined,
): DiskAlgorithmId {
  if (loadedScenario?.moduleType !== 'disk') {
    return 'fcfs'
  }

  return (
    diskAlgorithmOptions.find(
      (option) => option.id === loadedScenario.algorithm,
    )?.id ?? 'fcfs'
  )
}

function getInitialDiskScenarioInput(
  loadedScenario: SavedScenario | null | undefined,
): DiskScenarioInput {
  if (loadedScenario?.moduleType === 'disk') {
    const scenarioInput = loadedScenario.input as DiskScenarioInput

    return {
      requests: [...scenarioInput.requests],
      initialHead: scenarioInput.initialHead,
      diskStart: scenarioInput.diskStart,
      diskEnd: scenarioInput.diskEnd,
      direction: scenarioInput.direction,
    }
  }

  return {
    requests: [...(defaultSample?.input.requests ?? [98, 183])],
    initialHead: defaultSample?.input.initialHead ?? 53,
    diskStart: defaultSample?.input.diskStart ?? 0,
    diskEnd: defaultSample?.input.diskEnd ?? 199,
    direction: defaultSample?.input.direction ?? 'right',
  }
}

function parseNumberList(input: string): {
  values: number[]
  errors: string[]
} {
  if (input.trim().length === 0) {
    return { values: [], errors: ['Request queue cannot be empty.'] }
  }

  const values: number[] = []
  const errors: string[] = []

  input.split(',').forEach((token, index) => {
    const parsedValue = Number(token.trim())

    if (!Number.isInteger(parsedValue) || parsedValue < 0) {
      errors.push(`Request ${index + 1} must be an integer >= 0.`)
      return
    }

    values.push(parsedValue)
  })

  return { values, errors }
}

function formatNumberList(values: readonly number[]): string {
  return values.join(', ')
}

function coerceNonNegativeInteger(value: string): number {
  const parsedValue = Number(value)
  return Math.max(0, Number.isInteger(parsedValue) ? parsedValue : 0)
}

function toPercent(value: number, start: number, range: number): number {
  return Math.min(100, Math.max(0, ((value - start) / range) * 100))
}

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2)
}
