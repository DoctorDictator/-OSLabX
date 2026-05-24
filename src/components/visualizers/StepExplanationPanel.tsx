import type { SimulationStep } from '../../core/types/simulation'
import { Card } from '../common/Card'
import { EmptyState } from '../common/EmptyState'

interface StepExplanationPanelProps<StateSnapshot = unknown> {
  step: SimulationStep<StateSnapshot> | null
  className?: string
}

export function StepExplanationPanel<StateSnapshot = unknown>({
  step,
  className,
}: StepExplanationPanelProps<StateSnapshot>) {
  if (!step) {
    return (
      <EmptyState
        className={className}
        title="No step selected."
        description="Load a simulation result to inspect its timeline."
      />
    )
  }

  const stateDetails = formatStateSnapshot(step.stateSnapshot)

  return (
    <Card className={className}>
      <div className="flex flex-col gap-2 border-b border-white/10 pb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#dfff5f]">
          {step.timeIndex !== undefined ? `Time ${step.timeIndex}` : 'Step'}
        </p>
        <h2 className="text-xl font-semibold text-[#f6f7ee]">{step.title}</h2>
        <p className="text-sm leading-6 text-[#aeb4a8]">{step.description}</p>
      </div>

      <div className="mt-4 space-y-4">
        <section>
          <h3 className="text-sm font-semibold text-[#d8dccf]">Explanation</h3>
          <p className="mt-2 text-sm leading-6 text-[#aeb4a8]">
            {step.explanation}
          </p>
        </section>

        {stateDetails ? (
          <section>
            <h3 className="text-sm font-semibold text-[#d8dccf]">
              State details
            </h3>
            <pre className="mt-2 max-h-72 overflow-auto rounded-[18px] border border-white/10 bg-[#050605] p-4 text-xs leading-5 text-[#c5c9be]">
              {stateDetails}
            </pre>
          </section>
        ) : null}
      </div>
    </Card>
  )
}

function formatStateSnapshot(value: unknown): string | null {
  if (value === undefined) {
    return null
  }

  if (typeof value === 'string') {
    return value
  }

  try {
    const formatted = JSON.stringify(value, null, 2)
    return formatted ?? String(value)
  } catch {
    return String(value)
  }
}
