import type { SimulationStatus } from '../../core/types/simulation'
import { classNames } from '../../core/utils/classNames'
import { Button } from '../common/Button'

interface StepControlsProps {
  currentStepIndex: number
  totalSteps: number
  canGoNext: boolean
  canGoPrevious: boolean
  onNext: () => void
  onPrevious: () => void
  onReset: () => void
  status?: SimulationStatus
  className?: string
}

export function StepControls({
  currentStepIndex,
  totalSteps,
  canGoNext,
  canGoPrevious,
  onNext,
  onPrevious,
  onReset,
  status,
  className,
}: StepControlsProps) {
  const currentStepNumber =
    totalSteps > 0 && currentStepIndex >= 0 ? currentStepIndex + 1 : 0

  return (
    <div
      className={classNames(
        'flex flex-col gap-3 rounded-[24px] border border-white/10 bg-[#101210] p-4 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div>
        <p className="text-sm font-semibold text-[#f6f7ee]">
          Step {currentStepNumber} of {totalSteps}
        </p>
        {status ? (
          <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[#858a7d]">
            {status}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          disabled={!canGoPrevious}
          onClick={onPrevious}
          size="sm"
          variant="secondary"
        >
          Previous
        </Button>
        <Button
          disabled={totalSteps === 0}
          onClick={onReset}
          size="sm"
          variant="ghost"
        >
          Reset
        </Button>
        <Button disabled={!canGoNext} onClick={onNext} size="sm">
          Next
        </Button>
      </div>
    </div>
  )
}
