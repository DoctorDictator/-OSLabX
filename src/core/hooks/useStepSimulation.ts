import { useCallback, useMemo, useState } from 'react'
import type {
  SimulationMetadata,
  SimulationMetrics,
  SimulationResult,
  SimulationStatus,
  SimulationTimelineState,
} from '../types/simulation'
import {
  canGoNext as canAdvanceTimeline,
  canGoPrevious as canRewindTimeline,
  createTimelineState,
  getCurrentStep,
  goToNextStep,
  goToPreviousStep,
  jumpToStep as jumpTimelineToStep,
  resetTimeline,
} from '../utils/simulationController'

export interface UseStepSimulationReturn<
  StateSnapshot = unknown,
  FinalState = StateSnapshot,
  Metrics extends SimulationMetrics = SimulationMetrics,
  Metadata extends SimulationMetadata = SimulationMetadata,
  Result extends SimulationResult<
    StateSnapshot,
    FinalState,
    Metrics,
    Metadata
  > = SimulationResult<StateSnapshot, FinalState, Metrics, Metadata>,
> {
  result: Result | null
  timelineState: SimulationTimelineState<Result>
  status: SimulationStatus
  currentStepIndex: number
  currentStep: Result['steps'][number] | null
  totalSteps: number
  canGoNext: boolean
  canGoPrevious: boolean
  goNext: () => void
  goPrevious: () => void
  reset: () => void
  jumpToStep: (index: number) => void
  setResult: (result: Result | null) => void
}

export function useStepSimulation<
  StateSnapshot = unknown,
  FinalState = StateSnapshot,
  Metrics extends SimulationMetrics = SimulationMetrics,
  Metadata extends SimulationMetadata = SimulationMetadata,
  Result extends SimulationResult<
    StateSnapshot,
    FinalState,
    Metrics,
    Metadata
  > = SimulationResult<StateSnapshot, FinalState, Metrics, Metadata>,
>(
  initialResult: Result | null = null,
): UseStepSimulationReturn<
  StateSnapshot,
  FinalState,
  Metrics,
  Metadata,
  Result
> {
  const [timelineState, setTimelineState] = useState<
    SimulationTimelineState<Result>
  >(() => createTimelineState<Result>(initialResult))

  const currentStep = useMemo(
    () => getCurrentStep(timelineState),
    [timelineState],
  )
  const canGoNext = useMemo(
    () => canAdvanceTimeline(timelineState),
    [timelineState],
  )
  const canGoPrevious = useMemo(
    () => canRewindTimeline(timelineState),
    [timelineState],
  )

  const goNext = useCallback(() => {
    setTimelineState((state) => goToNextStep(state))
  }, [])

  const goPrevious = useCallback(() => {
    setTimelineState((state) => goToPreviousStep(state))
  }, [])

  const reset = useCallback(() => {
    setTimelineState((state) => resetTimeline(state))
  }, [])

  const jumpToStep = useCallback((index: number) => {
    setTimelineState((state) => jumpTimelineToStep(state, index))
  }, [])

  const setResult = useCallback((result: Result | null) => {
    setTimelineState(createTimelineState(result))
  }, [])

  return {
    result: timelineState.result,
    timelineState,
    status: timelineState.status,
    currentStepIndex: timelineState.currentStepIndex,
    currentStep,
    totalSteps: timelineState.totalSteps,
    canGoNext,
    canGoPrevious,
    goNext,
    goPrevious,
    reset,
    jumpToStep,
    setResult,
  }
}
