import type {
  ValidationIssue,
  ValidationResult,
} from '../../../core/validation/common'
import {
  createValidationResult,
  isInteger,
} from '../../../core/validation/common'
import type { PageReplacementInput } from './types'

export class PageReplacementValidationError extends Error {
  readonly issues: readonly ValidationIssue[]

  constructor(issues: readonly ValidationIssue[]) {
    super(issues.map((issue) => issue.message).join(' '))
    this.name = 'PageReplacementValidationError'
    this.issues = issues
  }
}

export function validatePageReplacementInput(
  input: PageReplacementInput,
): ValidationResult {
  const issues: ValidationIssue[] = []

  if (
    !Array.isArray(input.referenceString) ||
    input.referenceString.length === 0
  ) {
    issues.push({
      field: 'referenceString',
      message: 'Reference string cannot be empty.',
    })
  }

  input.referenceString.forEach((page, index) => {
    if (!isInteger(page) || page < 0) {
      issues.push({
        field: `referenceString.${index}`,
        message: 'Page numbers must be integers greater than or equal to 0.',
      })
    }
  })

  if (!isInteger(input.frameCount) || input.frameCount <= 0) {
    issues.push({
      field: 'frameCount',
      message: 'Frame count must be greater than 0.',
    })
  }

  return createValidationResult(issues)
}

export function assertValidPageReplacementInput(
  input: PageReplacementInput,
): PageReplacementInput {
  const validation = validatePageReplacementInput(input)

  if (!validation.valid) {
    throw new PageReplacementValidationError(validation.issues)
  }

  return {
    referenceString: [...input.referenceString],
    frameCount: input.frameCount,
  }
}
