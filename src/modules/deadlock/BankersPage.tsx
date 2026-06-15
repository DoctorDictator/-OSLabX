import { useMemo, useState } from 'react'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Card } from '../../components/common/Card'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import { Input } from '../../components/common/Input'
import { SectionHeader } from '../../components/common/SectionHeader'
import { Select } from '../../components/common/Select'
import { SimulationActions } from '../../components/common/SimulationActions'
import { StepControls } from '../../components/visualizers/StepControls'
import { useTutorial } from '../../core/hooks/useTutorial'
import { TutorialOverlay } from '../../components/common/TutorialOverlay'
import type { SavedScenario } from '../../core/storage/scenarioStorage'
import { classNames } from '../../core/utils/classNames'
import {
  deniedRequestExample,
  grantableRequestExample,
  safeBankerExample,
  unsafeBankerExample,
} from '../../data/examples/bankerExamples'
import { bankersTutorial } from '../../data/tutorials/bankersTutorial'
import {
  runResourceRequestAlgorithm,
  runSafetyAlgorithm,
  validateBankerInput,
  type BankerInput,
  type BankerResult,
  type BankerStep,
  type ResourceRequestResult,
} from './core'

interface BankerSample {
  id: string
  name: string
  input: BankerInput
}

interface BankersPageProps {
  loadedScenario?: SavedScenario | null
}

const bankerSamples: readonly BankerSample[] = [
  {
    id: 'safe',
    name: 'Safe state',
    input: safeBankerExample,
  },
  {
    id: 'unsafe',
    name: 'Unsafe state',
    input: unsafeBankerExample,
  },
]

const defaultInput = cloneBankerInput(safeBankerExample)

export function BankersPage({ loadedScenario }: BankersPageProps) {
  const initialInput = getInitialBankerInput(loadedScenario)
  const [input, setInput] = useState<BankerInput>(() =>
    cloneBankerInput(initialInput),
  )
  const [selectedSampleId, setSelectedSampleId] = useState('safe')
  const [result, setResult] = useState<BankerResult | null>(null)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [runError, setRunError] = useState<string | null>(null)
  const [requestProcessId, setRequestProcessId] = useState(
    initialInput.processIds[0] ?? grantableRequestExample.processId,
  )
  const [requestVector, setRequestVector] = useState<number[]>(() => [
    ...resizeVector(
      grantableRequestExample.request,
      initialInput.resourceIds.length,
      0,
    ),
  ])
  const [requestResult, setRequestResult] =
    useState<ResourceRequestResult | null>(null)

  const validation = useMemo(() => validateBankerInput(input), [input])

  const tutorial = useTutorial(bankersTutorial)

  const currentStep = result?.steps[currentStepIndex] ?? null
  const processCount = input.processIds.length
  const resourceCount = input.resourceIds.length
  const needMatrix = result?.need ?? []
  const selectedProcessIndex = currentStep?.selectedProcessId
    ? input.processIds.indexOf(currentStep.selectedProcessId)
    : -1
  const currentCondition =
    currentStep?.canFinish === null || currentStep === null
      ? 'No condition check'
      : currentStep.canFinish
        ? 'Need <= Work'
        : 'Need > Work'

  const clearResults = (): void => {
    setResult(null)
    setCurrentStepIndex(0)
    setRunError(null)
    setRequestResult(null)
  }

  const updateInput = (nextInput: BankerInput): void => {
    setInput(nextInput)
    setRequestProcessId(nextInput.processIds[0] ?? '')
    setRequestVector((currentVector) =>
      resizeVector(currentVector, nextInput.resourceIds.length, 0),
    )
    clearResults()
  }

  const runSafetyCheck = (): void => {
    if (!validation.valid) {
      return
    }

    const nextResult = runSafetyAlgorithm(input)
    setResult(nextResult)
    setCurrentStepIndex(0)
    setRunError(nextResult.errors[0] ?? null)
    setRequestResult(null)
  }

  const loadSample = (): void => {
    const sample =
      bankerSamples.find((item) => item.id === selectedSampleId) ??
      bankerSamples[0]

    if (!sample) {
      return
    }

    updateInput(cloneBankerInput(sample.input))
    setRequestProcessId(sample.input.processIds[0] ?? '')
    setRequestVector(resizeVector([], sample.input.resourceIds.length, 0))
  }

  const resetResults = (): void => {
    clearResults()
  }

  const checkRequest = (): void => {
    const nextRequestResult = runResourceRequestAlgorithm(
      input,
      requestProcessId,
      requestVector,
    )
    setRequestResult(nextRequestResult)
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Deadlock"
        title="Banker's Algorithm Simulator"
        description="Validate system safety, inspect Work and Finish transitions, and test optional resource requests against the safety algorithm."
      />

      <div className="grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)] 2xl:grid-cols-[380px_minmax(0,1fr)_380px]">
        <Card className="space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-zinc-50">System input</h2>
            <p className="mt-1 text-sm leading-6 text-zinc-400">
              Resize the matrices safely, then run the safety check.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2" data-tutorial="system-size">
            <Input
              label="Processes"
              min={1}
              onChange={(event) =>
                updateInput(
                  resizeBankerInput(
                    input,
                    coercePositiveInteger(event.target.value),
                    resourceCount,
                  ),
                )
              }
              type="number"
              value={processCount}
            />
            <Input
              label="Resources"
              min={1}
              onChange={(event) =>
                updateInput(
                  resizeBankerInput(
                    input,
                    processCount,
                    coercePositiveInteger(event.target.value),
                  ),
                )
              }
              type="number"
              value={resourceCount}
            />
          </div>

          <EditableIdList
            ids={input.processIds}
            label="Process IDs"
            onChange={(index, value) =>
              updateInput({
                ...input,
                processIds: input.processIds.map((id, idIndex) =>
                  idIndex === index ? value : id,
                ),
              })
            }
            data-tutorial="process-resource-ids"
          />

          <EditableIdList
            ids={input.resourceIds}
            label="Resource IDs"
            onChange={(index, value) =>
              updateInput({
                ...input,
                resourceIds: input.resourceIds.map((id, idIndex) =>
                  idIndex === index ? value : id,
                ),
              })
            }
            data-tutorial="process-resource-ids"
          />

          <MatrixInput
            columnLabels={input.resourceIds}
            matrix={input.allocation}
            onChange={(rowIndex, columnIndex, value) =>
              updateInput({
                ...input,
                allocation: updateMatrixCell(
                  input.allocation,
                  rowIndex,
                  columnIndex,
                  value,
                ),
              })
            }
            rowLabels={input.processIds}
            title="Allocation"
            data-tutorial="allocation-matrix"
          />

          <MatrixInput
            columnLabels={input.resourceIds}
            matrix={input.maximum}
            onChange={(rowIndex, columnIndex, value) =>
              updateInput({
                ...input,
                maximum: updateMatrixCell(
                  input.maximum,
                  rowIndex,
                  columnIndex,
                  value,
                ),
              })
            }
            rowLabels={input.processIds}
            title="Maximum"
            data-tutorial="maximum-matrix"
          />

          <VectorInput
            label="Available"
            onChange={(index, value) =>
              updateInput({
                ...input,
                available: updateVectorValue(input.available, index, value),
              })
            }
            resourceIds={input.resourceIds}
            values={input.available}
            data-tutorial="available-vector"
          />

          <div className="grid gap-3 sm:grid-cols-[1fr_auto] xl:grid-cols-1" data-tutorial="sample-scenarios">
            <Select
              label="Sample"
              onChange={(event) => setSelectedSampleId(event.target.value)}
              options={bankerSamples.map((sample) => ({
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

          <div className="grid gap-2 sm:grid-cols-2">
            <Button disabled={!validation.valid} onClick={runSafetyCheck} data-tutorial="run-safety">
              Run safety check
            </Button>
            <Button onClick={resetResults} variant="ghost">
              Reset
            </Button>
          </div>

          <ValidationMessages
            messages={validation.issues.map((issue) => issue.message)}
          />
          <ErrorMessage>{runError}</ErrorMessage>

          <details className="rounded-[24px] border border-white/10 bg-[#101210] p-4" data-tutorial="request-check">
            <summary className="cursor-pointer text-sm font-semibold text-[#f6f7ee]">
              Resource request check
            </summary>
            <div className="mt-4 space-y-4">
              <Select
                label="Process"
                onChange={(event) => setRequestProcessId(event.target.value)}
                options={input.processIds.map((processId) => ({
                  label: processId,
                  value: processId,
                }))}
                value={requestProcessId}
              />
              <VectorInput
                label="Request"
                onChange={(index, value) =>
                  setRequestVector((currentVector) =>
                    updateVectorValue(currentVector, index, value),
                  )
                }
                resourceIds={input.resourceIds}
                values={requestVector}
              />
              <div className="grid gap-2 sm:grid-cols-2">
                <Button onClick={checkRequest} variant="secondary">
                  Check request
                </Button>
                <Button
                  onClick={() => {
                    setRequestProcessId(deniedRequestExample.processId)
                    setRequestVector([...deniedRequestExample.request])
                  }}
                  variant="ghost"
                >
                  Denied sample
                </Button>
              </div>
              <RequestResultPanel result={requestResult} />
            </div>
          </details>
        </Card>

        <div className="space-y-4">
          <MatrixDisplay
            columnLabels={input.resourceIds}
            highlightRowIndex={selectedProcessIndex}
            matrix={input.allocation}
            rowLabels={input.processIds}
            title="Allocation matrix"
          />
          <MatrixDisplay
            columnLabels={input.resourceIds}
            highlightRowIndex={selectedProcessIndex}
            matrix={input.maximum}
            rowLabels={input.processIds}
            title="Maximum matrix"
          />
          <MatrixDisplay
            columnLabels={input.resourceIds}
            highlightRowIndex={selectedProcessIndex}
            matrix={needMatrix}
            rowLabels={input.processIds}
            title="Need matrix"
            variant={currentStep?.canFinish === false ? 'danger' : 'normal'}
          />
          <div className="grid gap-4 lg:grid-cols-2">
            <VectorDisplay
              label="Work vector"
              resourceIds={input.resourceIds}
              values={currentStep?.workAfter ?? input.available}
            />
            <FinishVectorDisplay
              finish={
                currentStep?.finishAfter ?? input.processIds.map(() => false)
              }
              processIds={input.processIds}
            />
          </div>
          <SafeSequenceDisplay result={result} />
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
          <BankerStepPanel step={currentStep} />
          <Card className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-50">
              Current check
            </h2>
            <RuntimeFact
              label="Selected process"
              value={currentStep?.selectedProcessId ?? 'None'}
            />
            <RuntimeFact label="Condition" value={currentCondition} />
          </Card>
        </div>
      </div>

      <FinalResultCard result={result} />
      <SimulationActions
        algorithm="safety"
        csvColumns={bankerStepCsvColumns}
        csvRows={result ? result.steps : []}
        input={input}
        inputSummary={`${input.processIds.length} processes, ${input.resourceIds.length} resources`}
        moduleType="bankers"
        result={result}
        resultSummary={
          result
            ? `${result.safe ? 'Safe' : 'Unsafe'}; sequence ${result.safeSequence.join(' -> ') || 'none'}`
            : 'No result yet'
        }
        stepExplanations={result?.steps.map((step) => step.explanation) ?? []}
        title="Banker scenario"
      />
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

function EditableIdList({
  ids,
  label,
  onChange,
}: {
  ids: readonly string[]
  label: string
  onChange: (index: number, value: string) => void
}) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-[#d8dccf]">{label}</h3>
      <div className="grid gap-2 sm:grid-cols-2">
        {ids.map((id, index) => (
          <input
            aria-label={`${label} ${index + 1}`}
            className={inputCellClassName}
            key={index}
            onChange={(event) => onChange(index, event.target.value)}
            value={id}
          />
        ))}
      </div>
    </div>
  )
}

function MatrixInput({
  title,
  matrix,
  rowLabels,
  columnLabels,
  onChange,
}: {
  title: string
  matrix: readonly number[][]
  rowLabels: readonly string[]
  columnLabels: readonly string[]
  onChange: (rowIndex: number, columnIndex: number, value: number) => void
}) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-[#d8dccf]">{title}</h3>
      <div className="overflow-x-auto rounded-[24px] border border-white/10 bg-[#101210]">
        <table className="min-w-full divide-y divide-white/10 text-sm">
          <thead className="bg-white/[0.05] text-[#d8dccf]">
            <tr>
              <th className="px-2 py-2 text-left font-medium">Process</th>
              {columnLabels.map((label, index) => (
                <th className="px-2 py-2 text-center font-medium" key={index}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/8">
            {rowLabels.map((rowLabel, rowIndex) => (
              <tr key={rowIndex}>
                <td className="px-2 py-2 font-medium text-[#c5c9be]">
                  {rowLabel}
                </td>
                {columnLabels.map((_, columnIndex) => (
                  <td className="px-2 py-2" key={columnIndex}>
                    <input
                      aria-label={`${title} ${rowLabel} resource ${columnIndex + 1}`}
                      className={matrixCellInputClassName}
                      min={0}
                      onChange={(event) =>
                        onChange(
                          rowIndex,
                          columnIndex,
                          coerceNonNegativeInteger(event.target.value),
                        )
                      }
                      type="number"
                      value={matrix[rowIndex]?.[columnIndex] ?? 0}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function VectorInput({
  label,
  values,
  resourceIds,
  onChange,
}: {
  label: string
  values: readonly number[]
  resourceIds: readonly string[]
  onChange: (index: number, value: number) => void
}) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-[#d8dccf]">{label}</h3>
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(72px, 1fr))' }}
      >
        {resourceIds.map((resourceId, index) => (
          <label className="block" key={index}>
            <span className="mb-1 block text-xs text-[#858a7d]">
              {resourceId}
            </span>
            <input
              aria-label={`${label} ${resourceId}`}
              className={inputCellClassName}
              min={0}
              onChange={(event) =>
                onChange(index, coerceNonNegativeInteger(event.target.value))
              }
              type="number"
              value={values[index] ?? 0}
            />
          </label>
        ))}
      </div>
    </div>
  )
}

function MatrixDisplay({
  title,
  matrix,
  rowLabels,
  columnLabels,
  highlightRowIndex,
  variant = 'normal',
}: {
  title: string
  matrix: readonly number[][]
  rowLabels: readonly string[]
  columnLabels: readonly string[]
  highlightRowIndex: number
  variant?: 'normal' | 'danger'
}) {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-zinc-50">{title}</h2>
      {matrix.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-500">
          Run the safety check to calculate this matrix.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-[24px] border border-white/10 bg-[#101210]">
          <table className="min-w-full divide-y divide-white/10 text-sm">
            <thead className="bg-white/[0.05] text-[#d8dccf]">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Process</th>
                {columnLabels.map((resourceId, index) => (
                  <th className="px-3 py-2 text-center font-medium" key={index}>
                    {resourceId}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {rowLabels.map((processId, rowIndex) => (
                <tr
                  className={classNames(
                    rowIndex === highlightRowIndex &&
                      (variant === 'danger'
                        ? 'bg-[#ff6b5f]/15'
                        : 'bg-[#dfff5f]/15'),
                  )}
                  key={processId}
                >
                  <td className="px-3 py-2 font-medium text-[#d8dccf]">
                    {processId}
                  </td>
                  {columnLabels.map((_, columnIndex) => (
                    <td
                      className={classNames(
                        'px-3 py-2 text-center text-[#c5c9be]',
                        rowIndex === highlightRowIndex &&
                          (variant === 'danger'
                            ? 'text-[#ffb3ad]'
                            : 'text-[#dfff5f]'),
                      )}
                      key={columnIndex}
                    >
                      {matrix[rowIndex]?.[columnIndex] ?? 0}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

function VectorDisplay({
  label,
  values,
  resourceIds,
}: {
  label: string
  values: readonly number[]
  resourceIds: readonly string[]
}) {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-zinc-50">{label}</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {resourceIds.map((resourceId, index) => (
          <span
            className="rounded-full border border-[#dfff5f]/35 bg-[#dfff5f]/12 px-3 py-2 text-sm font-semibold text-[#dfff5f]"
            key={resourceId}
          >
            {resourceId}: {values[index] ?? 0}
          </span>
        ))}
      </div>
    </Card>
  )
}

function FinishVectorDisplay({
  processIds,
  finish,
}: {
  processIds: readonly string[]
  finish: readonly boolean[]
}) {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-zinc-50">Finish vector</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {processIds.map((processId, index) => (
          <Badge
            key={processId}
            variant={finish[index] ? 'available' : 'neutral'}
          >
            {processId}: {finish[index] ? 'true' : 'false'}
          </Badge>
        ))}
      </div>
    </Card>
  )
}

function SafeSequenceDisplay({ result }: { result: BankerResult | null }) {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-zinc-50">Safe sequence</h2>
      <p className="mt-3 text-sm text-zinc-400">
        {result?.safeSequence.length
          ? result.safeSequence.join(' -> ')
          : 'No safe sequence available yet.'}
      </p>
    </Card>
  )
}

function BankerStepPanel({ step }: { step: BankerStep | null }) {
  if (!step) {
    return (
      <Card>
        <h2 className="text-lg font-semibold text-zinc-50">Step explanation</h2>
        <p className="mt-3 text-sm leading-6 text-zinc-500">
          Run the safety check to inspect detailed Banker steps.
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
        {step.selectedProcessId
          ? `Check ${step.selectedProcessId}`
          : 'Algorithm setup'}
      </h2>
      <p className="mt-3 text-sm leading-6 text-zinc-400">{step.explanation}</p>
      <div className="mt-4 grid gap-3 text-sm">
        <RuntimeFact
          label="Work before"
          value={formatVector(step.workBefore)}
        />
        <RuntimeFact label="Work after" value={formatVector(step.workAfter)} />
        <RuntimeFact
          label="Finish before"
          value={formatBooleanVector(step.finishBefore)}
        />
        <RuntimeFact
          label="Finish after"
          value={formatBooleanVector(step.finishAfter)}
        />
      </div>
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

function RequestResultPanel({
  result,
}: {
  result: ResourceRequestResult | null
}) {
  if (!result) {
    return (
      <p className="text-sm leading-6 text-[#858a7d]">
        Enter a request vector and check whether it can be granted.
      </p>
    )
  }

  const label =
    result.decision === 'granted'
      ? 'Granted'
      : result.decision === 'must-wait'
        ? 'Wait'
        : 'Denied'

  return (
    <div className="rounded-[18px] border border-white/10 bg-[#101210] p-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-[#f6f7ee]">{label}</span>
        <Badge variant={result.granted ? 'available' : 'warning'}>
          {result.decision}
        </Badge>
      </div>
      <p className="mt-3 text-sm leading-6 text-[#aeb4a8]">
        {result.explanation}
      </p>
      <ValidationMessages messages={result.errors} />
    </div>
  )
}

function FinalResultCard({ result }: { result: BankerResult | null }) {
  if (!result) {
    return (
      <Card>
        <h2 className="text-xl font-semibold text-zinc-50">Final result</h2>
        <p className="mt-2 text-sm text-zinc-500">
          Run the safety check to view the final result.
        </p>
      </Card>
    )
  }

  return (
    <Card>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-zinc-50">Final result</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Final Work: {formatVector(result.finalWork)}
          </p>
        </div>
        <Badge variant={result.safe ? 'available' : 'warning'}>
          {result.safe ? 'Safe' : 'Unsafe'}
        </Badge>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <RuntimeFact
          label="Safe sequence"
          value={
            result.safeSequence.length
              ? result.safeSequence.join(' -> ')
              : 'None'
          }
        />
        <RuntimeFact
          label="Unfinished"
          value={
            result.unfinishedProcesses.length
              ? result.unfinishedProcesses.join(', ')
              : 'None'
          }
        />
      </div>
    </Card>
  )
}

function ValidationMessages({ messages }: { messages: readonly string[] }) {
  if (messages.length === 0) {
    return null
  }

  return (
    <div className="mt-3 rounded-[18px] border border-[#ff9d22]/30 bg-[#ff9d22]/10 px-3 py-2 text-sm text-[#ffbc57]">
      <p className="font-medium">Fix these inputs:</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {messages.map((message, index) => (
          <li key={`${message}-${index}`}>{message}</li>
        ))}
      </ul>
    </div>
  )
}

const inputCellClassName =
  'h-10 w-full rounded-[16px] border border-white/10 bg-[#090a09] px-3 text-sm font-medium text-[#f6f7ee] outline-none focus:border-[#dfff5f]/70 focus:ring-2 focus:ring-[#dfff5f]/15'

const matrixCellInputClassName =
  'h-9 w-16 rounded-[16px] border border-white/10 bg-[#090a09] px-2 text-center text-sm font-medium text-[#f6f7ee] outline-none focus:border-[#dfff5f]/70 focus:ring-2 focus:ring-[#dfff5f]/15'

const bankerStepCsvColumns = [
  { header: 'Step', value: (row: BankerStep) => row.stepNumber },
  {
    header: 'Process',
    value: (row: BankerStep) => row.selectedProcessId ?? '',
  },
  { header: 'Can Finish', value: (row: BankerStep) => row.canFinish ?? '' },
  {
    header: 'Work Before',
    value: (row: BankerStep) => formatVector(row.workBefore),
  },
  {
    header: 'Work After',
    value: (row: BankerStep) => formatVector(row.workAfter),
  },
  { header: 'Explanation', value: (row: BankerStep) => row.explanation },
]

function getInitialBankerInput(
  loadedScenario: SavedScenario | null | undefined,
): BankerInput {
  if (loadedScenario?.moduleType === 'bankers') {
    return cloneBankerInput(loadedScenario.input as BankerInput)
  }

  return cloneBankerInput(defaultInput)
}

function resizeBankerInput(
  input: BankerInput,
  processCount: number,
  resourceCount: number,
): BankerInput {
  return {
    processIds: resizeIds(input.processIds, processCount, 'P'),
    resourceIds: resizeIds(input.resourceIds, resourceCount, 'R'),
    allocation: resizeMatrix(input.allocation, processCount, resourceCount, 0),
    maximum: resizeMatrix(input.maximum, processCount, resourceCount, 0),
    available: resizeVector(input.available, resourceCount, 0),
  }
}

function resizeIds(ids: readonly string[], count: number, prefix: string) {
  return Array.from(
    { length: count },
    (_, index) => ids[index] ?? `${prefix}${index}`,
  )
}

function resizeMatrix(
  matrix: readonly number[][],
  rows: number,
  columns: number,
  fallbackValue: number,
): number[][] {
  return Array.from({ length: rows }, (_, rowIndex) =>
    resizeVector(matrix[rowIndex] ?? [], columns, fallbackValue),
  )
}

function resizeVector(
  vector: readonly number[],
  length: number,
  fallbackValue: number,
): number[] {
  return Array.from({ length }, (_, index) => vector[index] ?? fallbackValue)
}

function updateMatrixCell(
  matrix: readonly number[][],
  rowIndex: number,
  columnIndex: number,
  value: number,
): number[][] {
  return matrix.map((row, currentRowIndex) =>
    currentRowIndex === rowIndex
      ? updateVectorValue(row, columnIndex, value)
      : [...row],
  )
}

function updateVectorValue(
  vector: readonly number[],
  index: number,
  value: number,
): number[] {
  return vector.map((item, itemIndex) => (itemIndex === index ? value : item))
}

function cloneBankerInput(input: BankerInput): BankerInput {
  return {
    processIds: [...input.processIds],
    resourceIds: [...input.resourceIds],
    allocation: input.allocation.map((row) => [...row]),
    maximum: input.maximum.map((row) => [...row]),
    available: [...input.available],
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

function formatVector(vector: readonly number[]): string {
  return `[${vector.join(', ')}]`
}

function formatBooleanVector(vector: readonly boolean[]): string {
  return `[${vector.map((value) => (value ? 'true' : 'false')).join(', ')}]`
}
