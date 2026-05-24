export type PageReplacementAlgorithmName =
  | 'FIFO'
  | 'LRU'
  | 'Optimal'
  | 'Second Chance'

export interface PageReplacementInput {
  referenceString: number[]
  frameCount: number
}

export interface PageReplacementStepMetadata {
  frameIndex?: number
  pointerBefore?: number
  pointerAfter?: number
  referenceBitsBefore?: readonly boolean[]
  referenceBitsAfter?: readonly boolean[]
}

export interface PageReplacementStep {
  stepNumber: number
  currentPage: number
  framesBefore: ReadonlyArray<number | null>
  framesAfter: ReadonlyArray<number | null>
  hit: boolean
  fault: boolean
  replacedPage?: number
  explanation: string
  metadata: PageReplacementStepMetadata
}

export interface PageReplacementResult {
  algorithmName: PageReplacementAlgorithmName
  steps: readonly PageReplacementStep[]
  totalReferences: number
  pageHits: number
  pageFaults: number
  hitRatio: number
  faultRatio: number
  finalFrames: ReadonlyArray<number | null>
}
