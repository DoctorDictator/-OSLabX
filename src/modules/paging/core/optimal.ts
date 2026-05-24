import {
  buildPageReplacementResult,
  cloneFrames,
  createEmptyFrames,
  createPageReplacementStep,
  findFirstEmptyFrame,
  findFrameIndex,
} from './metrics'
import type { PageReplacementInput, PageReplacementResult } from './types'
import { assertValidPageReplacementInput } from './validators'

export function runOptimalPageReplacement(
  input: PageReplacementInput,
): PageReplacementResult {
  const normalizedInput = assertValidPageReplacementInput(input)
  const frames = createEmptyFrames(normalizedInput.frameCount)
  const steps = normalizedInput.referenceString.map((currentPage, index) => {
    const framesBefore = cloneFrames(frames)
    const hitFrameIndex = findFrameIndex(frames, currentPage)

    if (hitFrameIndex !== -1) {
      return createPageReplacementStep({
        stepNumber: index + 1,
        currentPage,
        framesBefore,
        framesAfter: frames,
        hit: true,
        explanation: `Page ${currentPage} is already loaded, so Optimal records a hit.`,
        metadata: { frameIndex: hitFrameIndex },
      })
    }

    const emptyFrameIndex = findFirstEmptyFrame(frames)

    if (emptyFrameIndex !== -1) {
      frames[emptyFrameIndex] = currentPage

      return createPageReplacementStep({
        stepNumber: index + 1,
        currentPage,
        framesBefore,
        framesAfter: frames,
        hit: false,
        explanation: `Page ${currentPage} faults and fills empty frame ${emptyFrameIndex + 1}.`,
        metadata: { frameIndex: emptyFrameIndex },
      })
    }

    const replacementIndex = findOptimalReplacementIndex(
      frames,
      normalizedInput.referenceString,
      index,
    )
    const replacedPage = frames[replacementIndex]

    if (replacedPage === null || replacedPage === undefined) {
      throw new Error('Optimal selected an invalid replacement frame.')
    }

    frames[replacementIndex] = currentPage

    return createPageReplacementStep({
      stepNumber: index + 1,
      currentPage,
      framesBefore,
      framesAfter: frames,
      hit: false,
      replacedPage,
      explanation: `Page ${currentPage} faults and replaces ${replacedPage}, whose next use is farthest in the future or absent.`,
      metadata: { frameIndex: replacementIndex },
    })
  })

  return buildPageReplacementResult('Optimal', steps)
}

function findOptimalReplacementIndex(
  frames: ReadonlyArray<number | null>,
  referenceString: readonly number[],
  currentReferenceIndex: number,
): number {
  let replacementIndex = 0
  let farthestNextUse = Number.NEGATIVE_INFINITY

  for (let frameIndex = 0; frameIndex < frames.length; frameIndex += 1) {
    const page = frames[frameIndex]

    if (page === null || page === undefined) {
      continue
    }

    const nextUseIndex = referenceString.indexOf(
      page,
      currentReferenceIndex + 1,
    )

    if (nextUseIndex === -1) {
      return frameIndex
    }

    if (nextUseIndex > farthestNextUse) {
      farthestNextUse = nextUseIndex
      replacementIndex = frameIndex
    }
  }

  return replacementIndex
}
