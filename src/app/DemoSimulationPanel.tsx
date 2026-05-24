import { Card } from '../components/common/Card'
import { StepControls } from '../components/visualizers/StepControls'
import { StepExplanationPanel } from '../components/visualizers/StepExplanationPanel'
import { useStepSimulation } from '../core/hooks/useStepSimulation'
import { schedulingExampleProcesses } from '../data/examples/schedulingExamples'
import {
  runFcfsScheduling,
  type SchedulingAggregateMetrics,
  type SchedulingFinalState,
  type SchedulingResult,
  type SchedulingStepMetadata,
  type SchedulingStepState,
} from '../modules/scheduling/core'

const dashboardSchedulingPreview = runFcfsScheduling(schedulingExampleProcesses)

export function DemoSimulationPanel() {
  const simulation = useStepSimulation<
    SchedulingStepState,
    SchedulingFinalState,
    SchedulingAggregateMetrics,
    SchedulingStepMetadata,
    SchedulingResult
  >(dashboardSchedulingPreview)
  const result = simulation.result ?? dashboardSchedulingPreview

  return (
    <section aria-labelledby="sample-trace-title" className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#858a7d]">
          Live simulator preview
        </p>
        <h2
          className="mt-1 text-2xl font-semibold text-[#f6f7ee]"
          id="sample-trace-title"
        >
          Sample CPU scheduling trace
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#aeb4a8]">
          This FCFS preview uses the same scheduling engine and timeline
          controls as the CPU Scheduling module.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <StepControls
            canGoNext={simulation.canGoNext}
            canGoPrevious={simulation.canGoPrevious}
            currentStepIndex={simulation.currentStepIndex}
            onNext={simulation.goNext}
            onPrevious={simulation.goPrevious}
            onReset={simulation.reset}
            status={simulation.status}
            totalSteps={simulation.totalSteps}
          />

          <StepExplanationPanel step={simulation.currentStep} />
        </div>

        <Card className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-[#f6f7ee]">
              Preview metrics
            </h3>
            <p className="mt-1 text-sm leading-6 text-[#aeb4a8]">
              Four processes, no idle gap, deterministic FCFS ordering.
            </p>
          </div>
          <MetricFact label="Algorithm" value={result.algorithmName} />
          <MetricFact
            label="Average waiting"
            value={formatNumber(result.averageWaitingTime)}
          />
          <MetricFact
            label="CPU utilization"
            value={`${formatNumber(result.cpuUtilization)}%`}
          />
          <MetricFact
            label="Context switches"
            value={String(result.contextSwitches)}
          />
        </Card>
      </div>
    </section>
  )
}

function MetricFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[18px] border border-white/10 bg-[#101210] px-3 py-2">
      <p className="text-xs uppercase tracking-[0.16em] text-[#858a7d]">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-[#f6f7ee]">{value}</p>
    </div>
  )
}

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2)
}
