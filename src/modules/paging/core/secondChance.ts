import {
  buildPageReplacementResult,
  cloneFrames,
  createEmptyFrames,
  createPageReplacementStep,
  findFrameIndex,
} from './metrics'
import type { PageReplacementInput, PageReplacementResult } from './types'
import { assertValidPageReplacementInput } from './validators'

export function runSecondChancePageReplacement(
  input: PageReplacementInput,
): PageReplacementResult {
  const normalizedInput = assertValidPageReplacementInput(input)
  const frames = createEmptyFrames(normalizedInput.frameCount)
  const referenceBits = Array.from(
    { length: normalizedInput.frameCount },
    () => false,
  )
  let pointer = 0

  const steps = normalizedInput.referenceString.map((currentPage, index) => {
    const framesBefore = cloneFrames(frames)
    const referenceBitsBefore = [...referenceBits]
    const pointerBefore = pointer
    const hitFrameIndex = findFrameIndex(frames, currentPage)

    if (hitFrameIndex !== -1) {
      referenceBits[hitFrameIndex] = true

      return createPageReplacementStep({
        stepNumber: index + 1,
        currentPage,
        framesBefore,
        framesAfter: frames,
        hit: true,
        explanation: `Page ${currentPage} is already loaded, so its reference bit is set to 1.`,
        metadata: {
          frameIndex: hitFrameIndex,
          pointerBefore,
          pointerAfter: pointer,
          referenceBitsBefore,
          referenceBitsAfter: referenceBits,
        },
      })
    }

    const emptyFrameIndex = findNextEmptyFrame(frames, pointer)

    if (emptyFrameIndex !== -1) {
      frames[emptyFrameIndex] = currentPage
      referenceBits[emptyFrameIndex] = true
      pointer = (emptyFrameIndex + 1) % frames.length

      return createPageReplacementStep({
        stepNumber: index + 1,
        currentPage,
        framesBefore,
        framesAfter: frames,
        hit: false,
        explanation: `Page ${currentPage} faults and fills the next empty frame; its reference bit is set to 1.`,
        metadata: {
          frameIndex: emptyFrameIndex,
          pointerBefore,
          pointerAfter: pointer,
          referenceBitsBefore,
          referenceBitsAfter: referenceBits,
        },
      })
    }

    const replacementIndex = findSecondChanceVictim(referenceBits, pointer)
    const replacedPage = frames[replacementIndex]

    if (replacedPage === null || replacedPage === undefined) {
      throw new Error('Second Chance selected an invalid replacement frame.')
    }

    frames[replacementIndex] = currentPage
    referenceBits[replacementIndex] = true
    pointer = (replacementIndex + 1) % frames.length

    return createPageReplacementStep({
      stepNumber: index + 1,
      currentPage,
      framesBefore,
      framesAfter: frames,
      hit: false,
      replacedPage,
      explanation: `Page ${currentPage} faults and replaces ${replacedPage}; pages with reference bit 1 received a second chance before replacement.`,
      metadata: {
        frameIndex: replacementIndex,
        pointerBefore,
        pointerAfter: pointer,
        referenceBitsBefore,
        referenceBitsAfter: referenceBits,
      },
    })
  })

  return buildPageReplacementResult('Second Chance', steps)
}

function findNextEmptyFrame(
  frames: ReadonlyArray<number | null>,
  pointer: number,
): number {
  for (let offset = 0; offset < frames.length; offset += 1) {
    const frameIndex = (pointer + offset) % frames.length

    if (frames[frameIndex] === null) {
      return frameIndex
    }
  }

  return -1
}

function findSecondChanceVictim(
  referenceBits: boolean[],
  pointer: number,
): number {
  let currentPointer = pointer

  while (true) {
    if (!referenceBits[currentPointer]) {
      return currentPointer
    }

    referenceBits[currentPointer] = false
    currentPointer = (currentPointer + 1) % referenceBits.length
  }
}
