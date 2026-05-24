export type {
  PageReplacementAlgorithmName,
  PageReplacementInput,
  PageReplacementResult,
  PageReplacementStep,
  PageReplacementStepMetadata,
} from './types'
export { runFifoPageReplacement } from './fifo'
export { runLruPageReplacement } from './lru'
export { runOptimalPageReplacement } from './optimal'
export { runSecondChancePageReplacement } from './secondChance'
export {
  PageReplacementValidationError,
  assertValidPageReplacementInput,
  validatePageReplacementInput,
} from './validators'
