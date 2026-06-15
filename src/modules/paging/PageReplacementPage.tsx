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
import { useTutorial } from '../../core/hooks/useTutorial'
import { TutorialOverlay } from '../../components/common/TutorialOverlay'
import type { SavedScenario } from '../../core/storage/scenarioStorage'
import { classNames } from '../../core/utils/classNames'
import { pageReplacementSamples } from '../../data/examples/pageReplacementExamples'
import { pagingTutorial } from '../../data/tutorials/pagingTutorial'
import {
  runFifoPageReplacement,
  runLruPageReplacement,
  runOptimalPageReplacement,
  runSecondChancePageReplacement,
  validatePageReplacementInput,
  type PageReplacementAlgorithmName,
  type PageReplacementInput,
  type PageReplacementResult,
  type PageReplacementStep,
} from './core'

type PageAlgorithmId = 'fifo' | 'lru' | 'optimal' | 'second-chance'

interface PageAlgorithmOption {
  id: PageAlgorithmId
  label: string
  engineName: PageReplacementAlgorithmName
}

interface PageReplacementPageProps {
  loadedScenario?: SavedScenario | null
}

interface PageScenarioInput {
  referenceString: number[]
  frameCount: number
}

interface ComparisonRow {
  algorithmName: PageReplacementAlgorithmName
  pageFaults: number
  pageHits: number
  hitRatio: number
}

const pageAlgorithmOptions: readonly [
  PageAlgorithmOption,
  ...PageAlgorithmOption[],
] = [
  { id: 'fifo', label: 'FIFO', engineName: 'FIFO' },
  { id: 'lru', label: 'LRU', engineName: 'LRU' },
  { id: 'optimal', label: 'Optimal', engineName: 'Optimal' },
  {
    id: 'second-chance',
    label: 'Second Chance',
    engineName: 'Second Chance',
  },
]

const defaultSample = pageReplacementSamples[0]

export function PageReplacementPage({
  loadedScenario,
}: PageReplacementPageProps) {
  const initialScenarioInput = getInitialPageScenarioInput(loadedScenario)
  const [selectedAlgorithmId, setSelectedAlgorithmId] =
    useState<PageAlgorithmId>(() => getInitialPageAlgorithmId(loadedScenario))
  const [selectedSampleId, setSelectedSampleId] = useState(
    defaultSample?.id ?? '',
  )
  const [referenceInput, setReferenceInput] = useState(() =>
    formatReferenceString(initialScenarioInput.referenceString),
  )
  const [frameCount, setFrameCount] = useState(initialScenarioInput.frameCount)
  const [result, setResult] = useState<PageReplacementResult | null>(null)
  const [comparisonRows, setComparisonRows] = useState<ComparisonRow[]>([])
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [runError, setRunError] = useState<string | null>(null)

  const selectedAlgorithm = getAlgorithmOption(selectedAlgorithmId)
  const parsedReferenceString = useMemo(
    () => parseReferenceString(referenceInput),
    [referenceInput],
  )
  const validation = useMemo(() => {
    if (parsedReferenceString.errors.length > 0) {
      return {
        valid: false,
        issues: parsedReferenceString.errors.map((message, index) => ({
          field: `referenceString.${index}`,
          message,
        })),
      }
    }

    return validatePageReplacementInput({
      referenceString: parsedReferenceString.values,
      frameCount,
    })
  }, [frameCount, parsedReferenceString])

  const tutorial = useTutorial(pagingTutorial)

  const currentStep = result?.steps[currentStepIndex] ?? null

  const clearResult = (): void => {
    setResult(null)
    setComparisonRows([])
    setCurrentStepIndex(0)
    setRunError(null)
  }

  const runSimulation = (): void => {
    if (!validation.valid) {
      return
    }

    const input = {
      referenceString: parsedReferenceString.values,
      frameCount,
    }

    try {
      const nextResult = runSelectedPageAlgorithm(selectedAlgorithmId, input)
      setResult(nextResult)
      setCurrentStepIndex(0)
      setRunError(null)
    } catch (error) {
      setResult(null)
      setRunError(
        error instanceof Error
          ? error.message
          : 'Unable to run page replacement simulation.',
      )
    }
  }

  const runComparison = (): void => {
    if (!validation.valid) {
      return
    }

    const input = {
      referenceString: parsedReferenceString.values,
      frameCount,
    }
    const rows = pageAlgorithmOptions.map((option) => {
      const algorithmResult = runSelectedPageAlgorithm(option.id, input)

      return {
        algorithmName: algorithmResult.algorithmName,
        pageFaults: algorithmResult.pageFaults,
        pageHits: algorithmResult.pageHits,
        hitRatio: algorithmResult.hitRatio,
      }
    })

    setComparisonRows(rows)
  }

  const loadSample = (): void => {
    const sample =
      pageReplacementSamples.find((item) => item.id === selectedSampleId) ??
      defaultSample

    if (!sample) {
      return
    }

    setReferenceInput(formatReferenceString(sample.input.referenceString))
    setFrameCount(sample.input.frameCount)
    clearResult()
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Paging"
        title="Page Replacement Simulator"
        description="Run page replacement algorithms step by step, inspect frame changes, and compare faults across policies."
      />

      <div className="grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)] 2xl:grid-cols-[360px_minmax(0,1fr)_360px]">
        <Card className="space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-zinc-50">
              Simulation input
            </h2>
            <p className="mt-1 text-sm leading-6 text-zinc-400">
              Enter a comma-separated reference string and frame count.
            </p>
          </div>

          <Select
            label="Algorithm"
            onChange={(event) => {
              setSelectedAlgorithmId(event.target.value as PageAlgorithmId)
              clearResult()
            }}
            options={pageAlgorithmOptions.map((option) => ({
              label: option.label,
              value: option.id,
            }))}
            value={selectedAlgorithmId}
            data-tutorial="algorithm-select"
          />

          <label className="block" data-tutorial="reference-string">
            <span className="mb-2 block text-sm font-medium text-zinc-200">
              Reference string
            </span>
            <textarea
              className="min-h-28 w-full resize-y rounded-[18px] border border-white/10 bg-[#090a09] px-4 py-3 text-sm font-medium leading-6 text-[#f6f7ee] outline-none placeholder:text-[#62675e] focus:border-[#dfff5f]/70 focus:ring-2 focus:ring-[#dfff5f]/15"
              onChange={(event) => {
                setReferenceInput(event.target.value)
                clearResult()
              }}
              placeholder="7,0,1,2,0,3,0,4,2,3,0,3"
              value={referenceInput}
            />
          </label>

          <Input
            label="Frame count"
            min={1}
            onChange={(event) => {
              setFrameCount(coercePositiveInteger(event.target.value))
              clearResult()
            }}
            type="number"
            value={frameCount}
            data-tutorial="frame-count"
          />

          <div className="grid gap-3 sm:grid-cols-[1fr_auto] xl:grid-cols-1" data-tutorial="sample-scenarios">
            <Select
              label="Sample"
              onChange={(event) => setSelectedSampleId(event.target.value)}
              options={pageReplacementSamples.map((sample) => ({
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
            data-tutorial="compare-algorithms"
          >
            Run comparison
          </Button>

          <ValidationMessages
            messages={validation.issues.map((issue) => issue.message)}
          />
          <ErrorMessage>{runError}</ErrorMessage>
        </Card>

        <div className="space-y-4">
          <Card className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-zinc-50">
                  Frame state
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  {result
                    ? `${result.algorithmName} step ${currentStepIndex + 1} of ${result.steps.length}`
                    : 'Run a simulation to inspect frames.'}
                </p>
              </div>
              <Badge
                variant={
                  currentStep
                    ? currentStep.hit
                      ? 'available'
                      : 'warning'
                    : 'neutral'
                }
              >
                {currentStep ? (currentStep.hit ? 'Hit' : 'Fault') : 'Not run'}
              </Badge>
            </div>

            <FrameVisualization frameCount={frameCount} step={currentStep} data-tutorial="frame-visualization" />
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            <RuntimeCard
              label="Current page"
              value={currentStep ? String(currentStep.currentPage) : 'None'}
            />
            <RuntimeCard
              label="Replaced page"
              value={
                currentStep?.replacedPage !== undefined
                  ? String(currentStep.replacedPage)
                  : 'None'
              }
            />
            <RuntimeCard
              label="Algorithm"
              value={result?.algorithmName ?? selectedAlgorithm.engineName}
            />
          </div>

           <Card>
             <h2 className="text-lg font-semibold text-zinc-50">
               Reference timeline
             </h2>
             <ReferenceTimeline
               currentStepIndex={result ? currentStepIndex : -1}
               references={parsedReferenceString.values}
               data-tutorial="reference-timeline"
             />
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
          <PageStepPanel step={currentStep} />
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-zinc-50">Metrics</h2>
        <MetricCards result={result} />
        <Card>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-zinc-50">
                Algorithm comparison
              </h3>
              <p className="mt-1 text-sm text-zinc-400">
                Run all four algorithms against the same input.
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
          csvColumns={pageStepCsvColumns}
          csvRows={result ? result.steps : []}
          input={{
            referenceString: parsedReferenceString.values,
            frameCount,
          }}
          inputSummary={`${parsedReferenceString.values.length} references, ${frameCount} frames`}
          moduleType="paging"
          result={result}
          resultSummary={
            result
              ? `${result.pageFaults} faults, ${result.pageHits} hits`
              : 'No result yet'
          }
          stepExplanations={result?.steps.map((step) => step.explanation) ?? []}
          title="Page replacement scenario"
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

function FrameVisualization({
  step,
  frameCount,
}: {
  step: PageReplacementStep | null
  frameCount: number
}) {
  const frames =
    step?.framesAfter ?? Array.from({ length: frameCount }, () => null)
  const changedFrameIndex = step?.metadata.frameIndex ?? -1

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {frames.map((page, frameIndex) => {
        const isChanged = frameIndex === changedFrameIndex
        const isHitPage = step?.hit && page === step.currentPage

        return (
          <div
            className={classNames(
              'rounded-[24px] border bg-[#101210] p-4',
              isChanged || isHitPage
                ? step?.hit
                  ? 'border-[#dfff5f]/60 bg-[#dfff5f]/15'
                  : 'border-[#ff9d22]/60 bg-[#ff9d22]/15'
                : 'border-white/10',
            )}
            key={frameIndex}
          >
            <p className="text-xs uppercase tracking-[0.16em] text-[#858a7d]">
              Frame {frameIndex + 1}
            </p>
            <p className="mt-2 text-4xl font-semibold text-[#f6f7ee]">
              {page ?? '-'}
            </p>
          </div>
        )
      })}
    </div>
  )
}

function ReferenceTimeline({
  references,
  currentStepIndex,
}: {
  references: readonly number[]
  currentStepIndex: number
}) {
  return (
    <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
      {references.map((page, index) => (
        <span
          className={classNames(
            'inline-flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-sm font-semibold',
            index === currentStepIndex
              ? 'border-[#dfff5f]/70 bg-[#dfff5f] text-[#050605]'
              : 'border-white/10 bg-[#101210] text-[#d8dccf]',
          )}
          key={`${page}-${index}`}
        >
          {page}
        </span>
      ))}
    </div>
  )
}

function PageStepPanel({ step }: { step: PageReplacementStep | null }) {
  if (!step) {
    return (
      <Card>
        <h2 className="text-lg font-semibold text-zinc-50">Step explanation</h2>
        <p className="mt-3 text-sm leading-6 text-zinc-500">
          Run a simulation to view per-reference trace details.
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
        Page {step.currentPage}: {step.hit ? 'Hit' : 'Fault'}
      </h2>
      <p className="mt-3 text-sm leading-6 text-zinc-400">{step.explanation}</p>
      <div className="mt-4 grid gap-3 text-sm">
        <RuntimeFact
          label="Frames before"
          value={formatFrames(step.framesBefore)}
        />
        <RuntimeFact
          label="Frames after"
          value={formatFrames(step.framesAfter)}
        />
        <RuntimeFact
          label="Replaced"
          value={
            step.replacedPage !== undefined ? String(step.replacedPage) : 'None'
          }
        />
      </div>
    </Card>
  )
}

function RuntimeCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold text-zinc-50">{value}</p>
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

function MetricCards({ result }: { result: PageReplacementResult | null }) {
  const metrics = result
    ? [
        { label: 'Page hits', value: String(result.pageHits) },
        { label: 'Page faults', value: String(result.pageFaults) },
        { label: 'Hit ratio', value: formatRatio(result.hitRatio) },
        { label: 'Fault ratio', value: formatRatio(result.faultRatio) },
      ]
    : []

  if (!result) {
    return (
      <div className="rounded-[24px] border border-dashed border-white/10 bg-[#101210] px-5 py-6 text-sm text-[#858a7d]">
        Run a simulation to view page replacement metrics.
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <Card className="p-4" key={metric.label}>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
            {metric.label}
          </p>
          <p className="mt-2 text-2xl font-semibold text-zinc-50">
            {metric.value}
          </p>
        </Card>
      ))}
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

const comparisonColumns: Array<TableColumn<ComparisonRow>> = [
  {
    key: 'algorithm',
    header: 'Algorithm',
    render: (row) => row.algorithmName,
  },
  {
    key: 'faults',
    header: 'Page faults',
    render: (row) => row.pageFaults,
    align: 'right',
  },
  {
    key: 'hits',
    header: 'Page hits',
    render: (row) => row.pageHits,
    align: 'right',
  },
  {
    key: 'hitRatio',
    header: 'Hit ratio',
    render: (row) => formatRatio(row.hitRatio),
    align: 'right',
  },
]

const pageStepCsvColumns = [
  { header: 'Step', value: (row: PageReplacementStep) => row.stepNumber },
  {
    header: 'Current Page',
    value: (row: PageReplacementStep) => row.currentPage,
  },
  { header: 'Hit', value: (row: PageReplacementStep) => row.hit },
  { header: 'Fault', value: (row: PageReplacementStep) => row.fault },
  {
    header: 'Replaced Page',
    value: (row: PageReplacementStep) => row.replacedPage ?? '',
  },
  {
    header: 'Frames Before',
    value: (row: PageReplacementStep) => formatFrames(row.framesBefore),
  },
  {
    header: 'Frames After',
    value: (row: PageReplacementStep) => formatFrames(row.framesAfter),
  },
  {
    header: 'Explanation',
    value: (row: PageReplacementStep) => row.explanation,
  },
]

function runSelectedPageAlgorithm(
  algorithmId: PageAlgorithmId,
  input: PageReplacementInput,
): PageReplacementResult {
  switch (algorithmId) {
    case 'fifo':
      return runFifoPageReplacement(input)
    case 'lru':
      return runLruPageReplacement(input)
    case 'optimal':
      return runOptimalPageReplacement(input)
    case 'second-chance':
      return runSecondChancePageReplacement(input)
  }
}

function getAlgorithmOption(algorithmId: PageAlgorithmId): PageAlgorithmOption {
  return (
    pageAlgorithmOptions.find((option) => option.id === algorithmId) ??
    pageAlgorithmOptions[0]
  )
}

function getInitialPageAlgorithmId(
  loadedScenario: SavedScenario | null | undefined,
): PageAlgorithmId {
  if (loadedScenario?.moduleType !== 'paging') {
    return 'fifo'
  }

  return (
    pageAlgorithmOptions.find(
      (option) => option.id === loadedScenario.algorithm,
    )?.id ?? 'fifo'
  )
}

function getInitialPageScenarioInput(
  loadedScenario: SavedScenario | null | undefined,
): PageScenarioInput {
  if (loadedScenario?.moduleType === 'paging') {
    const scenarioInput = loadedScenario.input as PageScenarioInput

    return {
      referenceString: [...scenarioInput.referenceString],
      frameCount: scenarioInput.frameCount,
    }
  }

  return {
    referenceString: [...(defaultSample?.input.referenceString ?? [7, 0, 1])],
    frameCount: defaultSample?.input.frameCount ?? 3,
  }
}

function parseReferenceString(input: string): {
  values: number[]
  errors: string[]
} {
  const trimmedInput = input.trim()

  if (trimmedInput.length === 0) {
    return {
      values: [],
      errors: ['Reference string cannot be empty.'],
    }
  }

  const tokens = trimmedInput.split(',')
  const values: number[] = []
  const errors: string[] = []

  tokens.forEach((token, index) => {
    const trimmedToken = token.trim()
    const parsedValue = Number(trimmedToken)

    if (
      trimmedToken.length === 0 ||
      !Number.isInteger(parsedValue) ||
      parsedValue < 0
    ) {
      errors.push(
        `Reference ${index + 1} must be an integer greater than or equal to 0.`,
      )
      return
    }

    values.push(parsedValue)
  })

  return { values, errors }
}

function coercePositiveInteger(value: string): number {
  const parsedValue = Number(value)
  return Math.max(1, Number.isInteger(parsedValue) ? parsedValue : 1)
}

function formatReferenceString(referenceString: readonly number[]): string {
  return referenceString.join(', ')
}

function formatFrames(frames: ReadonlyArray<number | null>): string {
  return `[${frames.map((page) => page ?? '-').join(', ')}]`
}

function formatRatio(value: number): string {
  return `${(value * 100).toFixed(2)}%`
}
