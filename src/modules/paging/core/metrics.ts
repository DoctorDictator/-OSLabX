import type {
  PageReplacementAlgorithmName,
  PageReplacementResult,
  PageReplacementStep,
  PageReplacementStepMetadata,
} from './types'

interface CreatePageReplacementStepParams {
  stepNumber: number
  currentPage: number
  framesBefore: ReadonlyArray<number | null>
  framesAfter: ReadonlyArray<number | null>
  hit: boolean
  replacedPage?: number
  explanation: string
  metadata?: PageReplacementStepMetadata
}

export function createEmptyFrames(frameCount: number): Array<number | null> {
  return Array.from({ length: frameCount }, () => null)
}

export function createPageReplacementStep({
  stepNumber,
  currentPage,
  framesBefore,
  framesAfter,
  hit,
  replacedPage,
  explanation,
  metadata = {},
}: CreatePageReplacementStepParams): PageReplacementStep {
  const step: PageReplacementStep = {
    stepNumber,
    currentPage,
    framesBefore: cloneFrames(framesBefore),
    framesAfter: cloneFrames(framesAfter),
    hit,
    fault: !hit,
    explanation,
    metadata: cloneMetadata(metadata),
  }

  if (replacedPage !== undefined) {
    step.replacedPage = replacedPage
  }

  return step
}

export function buildPageReplacementResult(
  algorithmName: PageReplacementAlgorithmName,
  steps: readonly PageReplacementStep[],
): PageReplacementResult {
  const totalReferences = steps.length
  const pageHits = steps.filter((step) => step.hit).length
  const pageFaults = steps.filter((step) => step.fault).length

  return {
    algorithmName,
    steps,
    totalReferences,
    pageHits,
    pageFaults,
    hitRatio: totalReferences > 0 ? pageHits / totalReferences : 0,
    faultRatio: totalReferences > 0 ? pageFaults / totalReferences : 0,
    finalFrames: cloneFrames(steps[steps.length - 1]?.framesAfter ?? []),
  }
}

export function cloneFrames(
  frames: ReadonlyArray<number | null>,
): Array<number | null> {
  return [...frames]
}

export function findFirstEmptyFrame(
  frames: ReadonlyArray<number | null>,
): number {
  return frames.findIndex((frame) => frame === null)
}

export function findFrameIndex(
  frames: ReadonlyArray<number | null>,
  page: number,
): number {
  return frames.findIndex((frame) => frame === page)
}

function cloneMetadata(
  metadata: PageReplacementStepMetadata,
): PageReplacementStepMetadata {
  const clone: PageReplacementStepMetadata = {}

  if (metadata.frameIndex !== undefined) {
    clone.frameIndex = metadata.frameIndex
  }

  if (metadata.pointerBefore !== undefined) {
    clone.pointerBefore = metadata.pointerBefore
  }

  if (metadata.pointerAfter !== undefined) {
    clone.pointerAfter = metadata.pointerAfter
  }

  if (metadata.referenceBitsBefore !== undefined) {
    clone.referenceBitsBefore = [...metadata.referenceBitsBefore]
  }

  if (metadata.referenceBitsAfter !== undefined) {
    clone.referenceBitsAfter = [...metadata.referenceBitsAfter]
  }

  return clone
}
