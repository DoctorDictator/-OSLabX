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

export function runLruPageReplacement(
  input: PageReplacementInput,
): PageReplacementResult {
  const normalizedInput = assertValidPageReplacementInput(input)
  const frames = createEmptyFrames(normalizedInput.frameCount)
  const lastUsedAt = new Map<number, number>()
  const steps = normalizedInput.referenceString.map((currentPage, index) => {
    const framesBefore = cloneFrames(frames)
    const hitFrameIndex = findFrameIndex(frames, currentPage)

    if (hitFrameIndex !== -1) {
      lastUsedAt.set(currentPage, index)

      return createPageReplacementStep({
        stepNumber: index + 1,
        currentPage,
        framesBefore,
        framesAfter: frames,
        hit: true,
        explanation: `Page ${currentPage} is already in memory and becomes the most recently used page.`,
        metadata: { frameIndex: hitFrameIndex },
      })
    }

    const emptyFrameIndex = findFirstEmptyFrame(frames)

    if (emptyFrameIndex !== -1) {
      frames[emptyFrameIndex] = currentPage
      lastUsedAt.set(currentPage, index)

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

    const replacementIndex = findLeastRecentlyUsedFrame(frames, lastUsedAt)
    const replacedPage = frames[replacementIndex]

    if (replacedPage === null || replacedPage === undefined) {
      throw new Error('LRU selected an invalid replacement frame.')
    }

    frames[replacementIndex] = currentPage
    lastUsedAt.delete(replacedPage)
    lastUsedAt.set(currentPage, index)

    return createPageReplacementStep({
      stepNumber: index + 1,
      currentPage,
      framesBefore,
      framesAfter: frames,
      hit: false,
      replacedPage,
      explanation: `Page ${currentPage} faults and replaces ${replacedPage}, the least recently used page.`,
      metadata: { frameIndex: replacementIndex },
    })
  })

  return buildPageReplacementResult('LRU', steps)
}

function findLeastRecentlyUsedFrame(
  frames: ReadonlyArray<number | null>,
  lastUsedAt: ReadonlyMap<number, number>,
): number {
  let replacementIndex = 0
  let oldestUse = Number.POSITIVE_INFINITY

  frames.forEach((page, frameIndex) => {
    if (page === null) {
      return
    }

    const lastUse = lastUsedAt.get(page) ?? Number.NEGATIVE_INFINITY

    if (lastUse < oldestUse) {
      oldestUse = lastUse
      replacementIndex = frameIndex
    }
  })

  return replacementIndex
}
