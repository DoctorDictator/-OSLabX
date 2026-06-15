import { Button } from './Button'
import { Card } from './Card'
import { classNames } from '../../core/utils/classNames'
import type { TutorialStep } from '../../core/hooks/useTutorial'

interface TutorialOverlayProps {
  step: TutorialStep
  currentStepIndex: number
  totalSteps: number
  onNext: () => void
  onPrevious: () => void
  onSkip: () => void
  onClose: () => void
  canGoPrevious: boolean
}

export function TutorialOverlay({
  step,
  currentStepIndex,
  totalSteps,
  onNext,
  onPrevious,
  onSkip,
  onClose,
  canGoPrevious,
}: TutorialOverlayProps) {
  if (typeof window === 'undefined') return null

  const targetElement = document.querySelector(step.targetSelector)
  const targetRect = targetElement?.getBoundingClientRect()

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="fixed inset-0 z-50 pointer-events-none">
        {targetRect && (
          <div
            className="absolute pointer-events-auto"
            style={{
              top: targetRect.top - 8,
              left: targetRect.left - 8,
              width: targetRect.width + 16,
              height: targetRect.height + 16,
            }}
          >
            <div className="relative rounded-[16px] border-2 border-[#dfff5f] bg-[#050605]">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="rounded-full bg-[#dfff5f] px-2 py-0.5 text-xs font-bold text-[#050605]">
                  Step {currentStepIndex + 1} of {totalSteps}
                </span>
              </div>
            </div>
          </div>
        )}

        <div
          className={classNames(
            'fixed bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-auto max-w-md w-full mx-4',
            targetRect && targetRect.top < window.innerHeight / 2
              ? 'bottom-6 top-auto'
              : 'top-6 bottom-auto',
          )}
        >
          <Card className="space-y-4 p-5 shadow-2xl border-[#dfff5f]/30">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-[#f6f7ee]">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#aeb4a8]">{step.description}</p>
              </div>
              <button
                onClick={onClose}
                className="text-[#858a7d] hover:text-[#f6f7ee] transition-colors"
                aria-label="Close tutorial"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <div className="flex gap-1.5">
                {Array.from({ length: totalSteps }, (_, i) => (
                  <span
                    key={i}
                    className={classNames(
                      'h-1.5 w-1.5 rounded-full transition-colors',
                      i === currentStepIndex ? 'bg-[#dfff5f]' : 'bg-white/20',
                    )}
                  />
                ))}
              </div>

              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onSkip}
                  disabled={currentStepIndex === totalSteps - 1}
                >
                  Skip
                </Button>
                {canGoPrevious ? (
                  <Button variant="secondary" size="sm" onClick={onPrevious}>
                    Back
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  onClick={onNext}
                  className={currentStepIndex === totalSteps - 1 ? 'bg-[#dfff5f] text-[#050605] hover:bg-[#c4d650]' : ''}
                >
                  {currentStepIndex === totalSteps - 1 ? 'Get Started' : 'Next'}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}