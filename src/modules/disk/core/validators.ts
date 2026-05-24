import type {
  ValidationIssue,
  ValidationResult,
} from '../../../core/validation/common'
import {
  createValidationResult,
  isInteger,
} from '../../../core/validation/common'
import type { DiskSchedulingInput } from './types'

export class DiskSchedulingValidationError extends Error {
  readonly issues: readonly ValidationIssue[]

  constructor(issues: readonly ValidationIssue[]) {
    super(issues.map((issue) => issue.message).join(' '))
    this.name = 'DiskSchedulingValidationError'
    this.issues = issues
  }
}

export function validateDiskSchedulingInput(
  input: DiskSchedulingInput,
): ValidationResult {
  const issues: ValidationIssue[] = []

  if (!Array.isArray(input.requests) || input.requests.length === 0) {
    issues.push({
      field: 'requests',
      message: 'Request list cannot be empty.',
    })
  }

  if (!isInteger(input.diskStart) || input.diskStart < 0) {
    issues.push({
      field: 'diskStart',
      message: 'Disk start must be greater than or equal to 0.',
    })
  }

  if (!isInteger(input.diskEnd) || input.diskEnd <= input.diskStart) {
    issues.push({
      field: 'diskEnd',
      message: 'Disk end must be greater than disk start.',
    })
  }

  if (
    !isInteger(input.initialHead) ||
    input.initialHead < input.diskStart ||
    input.initialHead > input.diskEnd
  ) {
    issues.push({
      field: 'initialHead',
      message: 'Initial head must be between disk start and disk end.',
    })
  }

  input.requests.forEach((request, index) => {
    if (
      !isInteger(request) ||
      request < input.diskStart ||
      request > input.diskEnd
    ) {
      issues.push({
        field: `requests.${index}`,
        message: 'All requests must be between disk start and disk end.',
      })
    }
  })

  if (input.direction !== 'left' && input.direction !== 'right') {
    issues.push({
      field: 'direction',
      message: 'Direction is required and must be left or right.',
    })
  }

  return createValidationResult(issues)
}

export function assertValidDiskSchedulingInput(
  input: DiskSchedulingInput,
): DiskSchedulingInput {
  const validation = validateDiskSchedulingInput(input)

  if (!validation.valid) {
    throw new DiskSchedulingValidationError(validation.issues)
  }

  return {
    requests: [...input.requests],
    initialHead: input.initialHead,
    diskStart: input.diskStart,
    diskEnd: input.diskEnd,
    direction: input.direction,
  }
}
