import type {
  SimulationResult,
  SimulationStatus,
  SimulationTimelineState,
} from '../types/simulation'

export function createTimelineState<Result extends SimulationResult>(
  result: Result | null = null,
): SimulationTimelineState<Result> {
  const totalSteps = result?.steps.length ?? 0
  const firstError = result?.errors?.[0] ?? null

  return {
    result,
    status: getInitialStatus(totalSteps, firstError),
    currentStepIndex: totalSteps > 0 ? 0 : -1,
    totalSteps,
    lastError: firstError,
  }
}

export function getCurrentStep<Result extends SimulationResult>(
  state: SimulationTimelineState<Result>,
): Result['steps'][number] | null {
  if (!state.result || !isValidStepIndex(state.currentStepIndex, state)) {
    return null
  }

  return state.result.steps[state.currentStepIndex] ?? null
}

export function canGoNext<Result extends SimulationResult>(
  state: SimulationTimelineState<Result>,
): boolean {
  return (
    state.result !== null &&
    state.currentStepIndex >= 0 &&
    state.currentStepIndex < state.totalSteps - 1
  )
}

export function canGoPrevious<Result extends SimulationResult>(
  state: SimulationTimelineState<Result>,
): boolean {
  return state.result !== null && state.currentStepIndex > 0
}

export function goToNextStep<Result extends SimulationResult>(
  state: SimulationTimelineState<Result>,
): SimulationTimelineState<Result> {
  if (!canGoNext(state)) {
    return state
  }

  const nextStepIndex = state.currentStepIndex + 1

  return {
    ...state,
    currentStepIndex: nextStepIndex,
    status: nextStepIndex === state.totalSteps - 1 ? 'completed' : 'running',
    lastError: null,
  }
}

export function goToPreviousStep<Result extends SimulationResult>(
  state: SimulationTimelineState<Result>,
): SimulationTimelineState<Result> {
  if (!canGoPrevious(state)) {
    return state
  }

  return {
    ...state,
    currentStepIndex: state.currentStepIndex - 1,
    status: 'paused',
    lastError: null,
  }
}

export function resetTimeline<Result extends SimulationResult>(
  state: SimulationTimelineState<Result>,
): SimulationTimelineState<Result> {
  return createTimelineState(state.result)
}

export function jumpToStep<Result extends SimulationResult>(
  state: SimulationTimelineState<Result>,
  stepIndex: number,
): SimulationTimelineState<Result> {
  if (!isValidStepIndex(stepIndex, state)) {
    return state
  }

  return {
    ...state,
    currentStepIndex: stepIndex,
    status: stepIndex === state.totalSteps - 1 ? 'completed' : 'paused',
    lastError: null,
  }
}

export function isValidStepIndex<Result extends SimulationResult>(
  stepIndex: number,
  state: SimulationTimelineState<Result>,
): boolean {
  return (
    Number.isInteger(stepIndex) &&
    stepIndex >= 0 &&
    stepIndex < state.totalSteps
  )
}

function getInitialStatus(
  totalSteps: number,
  firstError: string | null,
): SimulationStatus {
  if (firstError) {
    return 'error'
  }

  if (totalSteps > 0) {
    return 'prepared'
  }

  return 'idle'
}
