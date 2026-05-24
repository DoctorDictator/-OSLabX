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

export function runFifoPageReplacement(
  input: PageReplacementInput,
): PageReplacementResult {
  const normalizedInput = assertValidPageReplacementInput(input)
  const frames = createEmptyFrames(normalizedInput.frameCount)
  const loadQueue: number[] = []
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
        explanation: `Page ${currentPage} is already loaded, so FIFO records a hit and does not change the queue.`,
        metadata: { frameIndex: hitFrameIndex },
      })
    }

    const emptyFrameIndex = findFirstEmptyFrame(frames)

    if (emptyFrameIndex !== -1) {
      frames[emptyFrameIndex] = currentPage
      loadQueue.push(currentPage)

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

    const replacedPage = loadQueue.shift()

    if (replacedPage === undefined) {
      throw new Error('FIFO queue was unexpectedly empty.')
    }

    const replacementIndex = findFrameIndex(frames, replacedPage)
    frames[replacementIndex] = currentPage
    loadQueue.push(currentPage)

    return createPageReplacementStep({
      stepNumber: index + 1,
      currentPage,
      framesBefore,
      framesAfter: frames,
      hit: false,
      replacedPage,
      explanation: `Page ${currentPage} faults and replaces ${replacedPage}, the oldest loaded page.`,
      metadata: { frameIndex: replacementIndex },
    })
  })

  return buildPageReplacementResult('FIFO', steps)
}
