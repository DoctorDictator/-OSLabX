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
import { memoryAllocationSamples } from '../../data/examples/memoryExamples'
import { memoryTutorial } from '../../data/tutorials/memoryTutorial'
import {
  runBestFitAllocation,
  runFirstFitAllocation,
  runWorstFitAllocation,
  validateMemoryAllocationInput,
  type MemoryAllocationAlgorithmName,
  type MemoryAllocationInput,
  type MemoryAllocationResult,
  type MemoryAllocationStep,
  type MemoryBlock,
  type MemoryBlockType,
  type MemoryProcessRequest,
} from './core'

type MemoryAlgorithmId = 'first-fit' | 'best-fit' | 'worst-fit'

interface MemoryAlgorithmOption {
  id: MemoryAlgorithmId
  label: string
  engineName: MemoryAllocationAlgorithmName
}

interface MemoryComparisonRow {
  algorithmName: MemoryAllocationAlgorithmName
  allocatedCount: number
  failedCount: number
  externalFragmentation: number
  largestFreeBlock: number
}

interface MemoryAllocationPageProps {
  loadedScenario?: SavedScenario | null
}

type MemoryScenarioInput = MemoryAllocationInput

const algorithmOptions: readonly [
  MemoryAlgorithmOption,
  ...MemoryAlgorithmOption[],
] = [
  { id: 'first-fit', label: 'First Fit', engineName: 'First Fit' },
  { id: 'best-fit', label: 'Best Fit', engineName: 'Best Fit' },
  { id: 'worst-fit', label: 'Worst Fit', engineName: 'Worst Fit' },
]

const defaultSample = memoryAllocationSamples[0]
const fallbackInput: MemoryAllocationInput = {
  memorySize: 256,
  existingBlocks: [{ id: 'H1', start: 0, size: 256, type: 'free' }],
  processRequests: [{ processId: 'P1', size: 64 }],
}

export function MemoryAllocationPage({
  loadedScenario,
}: MemoryAllocationPageProps) {
  const initialScenarioInput = getInitialMemoryScenarioInput(loadedScenario)
  const [selectedAlgorithmId, setSelectedAlgorithmId] =
    useState<MemoryAlgorithmId>(() =>
      getInitialMemoryAlgorithmId(loadedScenario),
    )
  const [selectedSampleId, setSelectedSampleId] = useState(
    defaultSample?.id ?? '',
  )
  const [input, setInput] = useState<MemoryAllocationInput>(() =>
    cloneInput(initialScenarioInput),
  )
  const [result, setResult] = useState<MemoryAllocationResult | null>(null)
  const [comparisonRows, setComparisonRows] = useState<MemoryComparisonRow[]>(
    [],
  )
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [runError, setRunError] = useState<string | null>(null)

  const validation = useMemo(
    () => validateMemoryAllocationInput(input),
    [input],
  )

  const tutorial = useTutorial(memoryTutorial)

  const currentStep = result?.steps[currentStepIndex] ?? null
  const visibleBlocks =
    currentStep?.blocksAfter ?? result?.finalBlocks ?? input.existingBlocks

  const updateInput = (nextInput: MemoryAllocationInput): void => {
    setInput(nextInput)
    clearResult()
  }

  const runSimulation = (): void => {
    if (!validation.valid) {
      return
    }

    try {
      const nextResult = runSelectedAlgorithm(selectedAlgorithmId, input)
      setResult(nextResult)
      setCurrentStepIndex(0)
      setRunError(null)
    } catch (error) {
      setResult(null)
      setRunError(
        error instanceof Error
          ? error.message
          : 'Unable to run memory allocation simulation.',
      )
    }
  }

  const runComparison = (): void => {
    if (!validation.valid) {
      return
    }

    setComparisonRows(
      algorithmOptions.map((option) => {
        const algorithmResult = runSelectedAlgorithm(option.id, input)

        return {
          algorithmName: algorithmResult.algorithmName,
          allocatedCount: algorithmResult.allocatedProcesses.length,
          failedCount: algorithmResult.failedProcesses.length,
          externalFragmentation: algorithmResult.externalFragmentation,
          largestFreeBlock: algorithmResult.largestFreeBlock,
        }
      }),
    )
  }

  const loadSample = (): void => {
    const sample =
      memoryAllocationSamples.find((item) => item.id === selectedSampleId) ??
      defaultSample

    if (!sample) {
      return
    }

    setInput(cloneInput(sample.input))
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
        eyebrow="Memory Allocation"
        title="Contiguous Memory Allocation Simulator"
        description="Allocate process requests into contiguous free blocks using First Fit, Best Fit, or Worst Fit."
      />

      <div className="grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)] 2xl:grid-cols-[390px_minmax(0,1fr)_360px]">
        <Card className="space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-zinc-50">
              Simulation input
            </h2>
            <p className="mt-1 text-sm leading-6 text-zinc-400">
              Configure memory blocks and process requests.
            </p>
          </div>

          <Select
            label="Algorithm"
            onChange={(event) => {
              setSelectedAlgorithmId(event.target.value as MemoryAlgorithmId)
              clearResult()
            }}
            options={algorithmOptions.map((option) => ({
              label: option.label,
              value: option.id,
            }))}
            value={selectedAlgorithmId}
            data-tutorial="algorithm-select"
          />

          <Input
            label="Memory size"
            min={1}
            onChange={(event) =>
              updateInput({
                ...input,
                memorySize: coercePositiveInteger(event.target.value),
              })
            }
            type="number"
            value={input.memorySize}
            data-tutorial="memory-size"
          />

          <BlockEditor
            blocks={input.existingBlocks}
            memorySize={input.memorySize}
            onAdd={() =>
              updateInput({
                ...input,
                existingBlocks: [
                  ...input.existingBlocks,
                  {
                    id: `H${input.existingBlocks.length + 1}`,
                    start: 0,
                    size: 32,
                    type: 'free',
                  },
                ],
              })
            }
            onRemove={(index) =>
              updateInput({
                ...input,
                existingBlocks: input.existingBlocks.filter(
                  (_, blockIndex) => blockIndex !== index,
                ),
              })
            }
            onUpdate={(index, block) =>
              updateInput({
                ...input,
                existingBlocks: input.existingBlocks.map((item, blockIndex) =>
                  blockIndex === index ? block : item,
                ),
              })
            }
            data-tutorial="block-editor"
          />

          <RequestEditor
            onAdd={() =>
              updateInput({
                ...input,
                processRequests: [
                  ...input.processRequests,
                  {
                    processId: `P${input.processRequests.length + 1}`,
                    size: 32,
                  },
                ],
              })
            }
            onRemove={(index) =>
              updateInput({
                ...input,
                processRequests: input.processRequests.filter(
                  (_, requestIndex) => requestIndex !== index,
                ),
              })
            }
            onUpdate={(index, request) =>
              updateInput({
                ...input,
                processRequests: input.processRequests.map(
                  (item, requestIndex) =>
                    requestIndex === index ? request : item,
                ),
              })
            }
            requests={input.processRequests}
            data-tutorial="request-editor"
          />

          <div className="grid gap-3 sm:grid-cols-[1fr_auto] xl:grid-cols-1" data-tutorial="sample-scenarios">
            <Select
              label="Sample"
              onChange={(event) => setSelectedSampleId(event.target.value)}
              options={memoryAllocationSamples.map((sample) => ({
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
          <MemoryVisualization
            blocks={visibleBlocks}
            highlightedProcessId={currentStep?.processId ?? null}
            memorySize={input.memorySize}
            data-tutorial="memory-visualization"
          />
          <div className="grid gap-4 md:grid-cols-3">
            <RuntimeCard
              label="Allocated"
              value={String(result?.allocatedProcesses.length ?? 0)}
            />
            <RuntimeCard
              label="Failed"
              value={String(result?.failedProcesses.length ?? 0)}
            />
            <RuntimeCard
              label="Largest free"
              value={String(result?.largestFreeBlock ?? 0)}
            />
          </div>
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
          <MemoryStepPanel step={currentStep} />
        </div>
      </div>

      <section className="space-y-4">
        <div className="grid gap-4 md:grid-cols-4">
          <RuntimeCard
            label="Total free"
            value={String(result?.totalFreeMemory ?? 0)}
          />
          <RuntimeCard
            label="Largest free"
            value={String(result?.largestFreeBlock ?? 0)}
          />
          <RuntimeCard
            label="External fragmentation"
            value={String(result?.externalFragmentation ?? 0)}
          />
          <RuntimeCard
            label="Internal fragmentation"
            value={String(result?.internalFragmentation ?? 0)}
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Table
            columns={requestColumns}
            emptyMessage="Run a simulation to view allocated processes."
            getRowKey={(row) => row.processId}
            rows={result ? [...result.allocatedProcesses] : []}
          />
          <Table
            columns={requestColumns}
            emptyMessage="No failed allocations."
            getRowKey={(row) => row.processId}
            rows={result ? [...result.failedProcesses] : []}
          />
        </div>
        <Card>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-zinc-50">
                Algorithm comparison
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Compare allocation success and fragmentation.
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
          csvColumns={memoryStepCsvColumns}
          csvRows={result ? result.steps : []}
          input={input}
          inputSummary={`${input.memorySize} total memory, ${input.existingBlocks.length} blocks, ${input.processRequests.length} requests`}
          moduleType="memory"
          result={result}
          resultSummary={
            result
              ? `${result.allocatedProcesses.length} allocated, ${result.failedProcesses.length} failed`
              : 'No result yet'
          }
          stepExplanations={result?.steps.map((step) => step.explanation) ?? []}
          title="Memory allocation scenario"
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

function BlockEditor({
  blocks,
  memorySize,
  onUpdate,
  onAdd,
  onRemove,
}: {
  blocks: readonly MemoryBlock[]
  memorySize: number
  onUpdate: (index: number, block: MemoryBlock) => void
  onAdd: () => void
  onRemove: (index: number) => void
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-[#d8dccf]">Initial blocks</h3>
        <Button onClick={onAdd} size="sm" variant="secondary">
          Add block
        </Button>
      </div>
      <div className="space-y-2">
        {blocks.map((block, index) => (
          <div className="grid grid-cols-5 gap-2" key={index}>
            <input
              className={inputCellClassName}
              onChange={(event) =>
                onUpdate(index, { ...block, id: event.target.value })
              }
              value={block.id}
            />
            <input
              className={inputCellClassName}
              max={memorySize}
              min={0}
              onChange={(event) =>
                onUpdate(index, {
                  ...block,
                  start: coerceNonNegativeInteger(event.target.value),
                })
              }
              type="number"
              value={block.start}
            />
            <input
              className={inputCellClassName}
              min={1}
              onChange={(event) =>
                onUpdate(index, {
                  ...block,
                  size: coercePositiveInteger(event.target.value),
                })
              }
              type="number"
              value={block.size}
            />
            <select
              className={inputCellClassName}
              onChange={(event) =>
                onUpdate(index, {
                  ...block,
                  type: event.target.value as MemoryBlockType,
                })
              }
              value={block.type}
            >
              <option value="free">Free</option>
              <option value="process">Process</option>
            </select>
            <Button onClick={() => onRemove(index)} size="sm" variant="ghost">
              Remove
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}

function RequestEditor({
  requests,
  onUpdate,
  onAdd,
  onRemove,
}: {
  requests: readonly MemoryProcessRequest[]
  onUpdate: (index: number, request: MemoryProcessRequest) => void
  onAdd: () => void
  onRemove: (index: number) => void
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-[#d8dccf]">
          Process requests
        </h3>
        <Button onClick={onAdd} size="sm" variant="secondary">
          Add request
        </Button>
      </div>
      <div className="space-y-2">
        {requests.map((request, index) => (
          <div className="grid grid-cols-[1fr_1fr_auto] gap-2" key={index}>
            <input
              className={inputCellClassName}
              onChange={(event) =>
                onUpdate(index, { ...request, processId: event.target.value })
              }
              value={request.processId}
            />
            <input
              className={inputCellClassName}
              min={1}
              onChange={(event) =>
                onUpdate(index, {
                  ...request,
                  size: coercePositiveInteger(event.target.value),
                })
              }
              type="number"
              value={request.size}
            />
            <Button
              disabled={requests.length <= 1}
              onClick={() => onRemove(index)}
              size="sm"
              variant="ghost"
            >
              Remove
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}

function MemoryVisualization({
  blocks,
  memorySize,
  highlightedProcessId,
}: {
  blocks: readonly MemoryBlock[]
  memorySize: number
  highlightedProcessId: string | null
}) {
  const sortedBlocks = [...blocks].sort(
    (left, right) => left.start - right.start,
  )

  return (
    <Card>
      <h2 className="text-lg font-semibold text-zinc-50">Memory blocks</h2>
      <div className="mt-4 overflow-x-auto rounded-[24px] border border-white/10 bg-[#101210] p-4">
        <div className="flex min-w-[720px]">
          {sortedBlocks.map((block) => (
            <div
              className={classNames(
                'relative mr-2 flex h-28 min-w-20 flex-col justify-between rounded-[22px] p-3 text-sm font-semibold last:mr-0',
                block.type === 'free'
                  ? 'border border-white/10 bg-white/10 text-[#d8dccf]'
                  : highlightedProcessId === block.id
                    ? 'bg-[#dfff5f] text-[#050605]'
                    : 'bg-[#a66cff] text-[#f6f7ee]',
              )}
              key={`${block.id}-${block.start}`}
              style={{
                width: `${Math.max(8, (block.size / memorySize) * 100)}%`,
              }}
            >
              <span className="font-semibold">{block.id}</span>
              <span>{block.type}</span>
              <span>
                {block.start}-{block.start + block.size}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}

function MemoryStepPanel({ step }: { step: MemoryAllocationStep | null }) {
  if (!step) {
    return (
      <Card>
        <h2 className="text-lg font-semibold text-zinc-50">Step explanation</h2>
        <p className="mt-3 text-sm leading-6 text-zinc-500">
          Run a simulation to inspect allocation decisions.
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
        {step.processId}: {step.allocated ? 'Allocated' : 'Failed'}
      </h2>
      <p className="mt-3 text-sm leading-6 text-zinc-400">{step.explanation}</p>
      <div className="mt-4 grid gap-3">
        <RuntimeFact
          label="Requested size"
          value={String(step.requestedSize)}
        />
        <RuntimeFact label="Reason" value={step.reason} />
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

const requestColumns: Array<TableColumn<MemoryProcessRequest>> = [
  { key: 'process', header: 'Process', render: (row) => row.processId },
  { key: 'size', header: 'Size', render: (row) => row.size, align: 'right' },
]

const comparisonColumns: Array<TableColumn<MemoryComparisonRow>> = [
  { key: 'algorithm', header: 'Algorithm', render: (row) => row.algorithmName },
  {
    key: 'allocated',
    header: 'Allocated',
    render: (row) => row.allocatedCount,
    align: 'right',
  },
  {
    key: 'failed',
    header: 'Failed',
    render: (row) => row.failedCount,
    align: 'right',
  },
  {
    key: 'external',
    header: 'External fragmentation',
    render: (row) => row.externalFragmentation,
    align: 'right',
  },
  {
    key: 'largest',
    header: 'Largest free',
    render: (row) => row.largestFreeBlock,
    align: 'right',
  },
]

const memoryStepCsvColumns = [
  { header: 'Step', value: (row: MemoryAllocationStep) => row.stepNumber },
  { header: 'Process', value: (row: MemoryAllocationStep) => row.processId },
  {
    header: 'Requested Size',
    value: (row: MemoryAllocationStep) => row.requestedSize,
  },
  { header: 'Allocated', value: (row: MemoryAllocationStep) => row.allocated },
  { header: 'Reason', value: (row: MemoryAllocationStep) => row.reason },
  {
    header: 'Explanation',
    value: (row: MemoryAllocationStep) => row.explanation,
  },
]

const inputCellClassName =
  'h-10 w-full rounded-[16px] border border-white/10 bg-[#090a09] px-3 text-sm font-medium text-[#f6f7ee] outline-none focus:border-[#dfff5f]/70 focus:ring-2 focus:ring-[#dfff5f]/15'

function runSelectedAlgorithm(
  algorithmId: MemoryAlgorithmId,
  input: MemoryAllocationInput,
): MemoryAllocationResult {
  switch (algorithmId) {
    case 'first-fit':
      return runFirstFitAllocation(input)
    case 'best-fit':
      return runBestFitAllocation(input)
    case 'worst-fit':
      return runWorstFitAllocation(input)
  }
}

function getInitialMemoryAlgorithmId(
  loadedScenario: SavedScenario | null | undefined,
): MemoryAlgorithmId {
  if (loadedScenario?.moduleType !== 'memory') {
    return 'first-fit'
  }

  return (
    algorithmOptions.find((option) => option.id === loadedScenario.algorithm)
      ?.id ?? 'first-fit'
  )
}

function getInitialMemoryScenarioInput(
  loadedScenario: SavedScenario | null | undefined,
): MemoryScenarioInput {
  if (loadedScenario?.moduleType === 'memory') {
    return cloneInput(loadedScenario.input as MemoryScenarioInput)
  }

  return cloneInput(defaultSample?.input ?? fallbackInput)
}

function cloneInput(input: MemoryAllocationInput): MemoryAllocationInput {
  return {
    memorySize: input.memorySize,
    existingBlocks: input.existingBlocks.map((block) => ({ ...block })),
    processRequests: input.processRequests.map((request) => ({ ...request })),
  }
}

function coercePositiveInteger(value: string): number {
  const parsedValue = Number(value)
  return Math.max(1, Number.isInteger(parsedValue) ? parsedValue : 1)
}

function coerceNonNegativeInteger(value: string): number {
  const parsedValue = Number(value)
  return Math.max(0, Number.isInteger(parsedValue) ? parsedValue : 0)
}
