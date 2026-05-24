import type {
  ValidationIssue,
  ValidationResult,
} from '../../../core/validation/common'
import {
  createValidationResult,
  isInteger,
  isNonEmptyString,
} from '../../../core/validation/common'
import type { MemoryAllocationInput } from './types'

export class MemoryAllocationValidationError extends Error {
  readonly issues: readonly ValidationIssue[]

  constructor(issues: readonly ValidationIssue[]) {
    super(issues.map((issue) => issue.message).join(' '))
    this.name = 'MemoryAllocationValidationError'
    this.issues = issues
  }
}

export function validateMemoryAllocationInput(
  input: MemoryAllocationInput,
): ValidationResult {
  const issues: ValidationIssue[] = []

  if (!isInteger(input.memorySize) || input.memorySize <= 0) {
    issues.push({
      field: 'memorySize',
      message: 'Memory size must be greater than 0.',
    })
  }

  if (!Array.isArray(input.existingBlocks)) {
    issues.push({
      field: 'existingBlocks',
      message: 'Existing blocks are required.',
    })
  }

  if (
    !Array.isArray(input.processRequests) ||
    input.processRequests.length === 0
  ) {
    issues.push({
      field: 'processRequests',
      message: 'At least one process request is required.',
    })
  }

  input.existingBlocks.forEach((block, index) => {
    if (!isNonEmptyString(block.id)) {
      issues.push({
        field: `existingBlocks.${index}.id`,
        message: 'Block ID cannot be empty.',
      })
    }

    if (block.type !== 'process' && block.type !== 'free') {
      issues.push({
        field: `existingBlocks.${index}.type`,
        message: 'Block type must be process or free.',
      })
    }

    if (!isInteger(block.start) || block.start < 0) {
      issues.push({
        field: `existingBlocks.${index}.start`,
        message: 'Block start must be an integer greater than or equal to 0.',
      })
    }

    if (!isInteger(block.size) || block.size <= 0) {
      issues.push({
        field: `existingBlocks.${index}.size`,
        message: 'Block size must be greater than 0.',
      })
    }

    if (block.start + block.size > input.memorySize) {
      issues.push({
        field: `existingBlocks.${index}`,
        message: 'Blocks must fit inside memory.',
      })
    }
  })

  const sortedBlocks = [...input.existingBlocks].sort(
    (left, right) => left.start - right.start,
  )

  sortedBlocks.forEach((block, index) => {
    const nextBlock = sortedBlocks[index + 1]

    if (nextBlock && block.start + block.size > nextBlock.start) {
      issues.push({
        field: 'existingBlocks',
        message: 'Blocks must not overlap.',
      })
    }
  })

  const seenProcessIds = new Set<string>()

  input.processRequests.forEach((request, index) => {
    if (!isNonEmptyString(request.processId)) {
      issues.push({
        field: `processRequests.${index}.processId`,
        message: 'Process ID cannot be empty.',
      })
    } else if (seenProcessIds.has(request.processId)) {
      issues.push({
        field: `processRequests.${index}.processId`,
        message: `Duplicate process request "${request.processId}" is not allowed.`,
      })
    } else {
      seenProcessIds.add(request.processId)
    }

    if (!isInteger(request.size) || request.size <= 0) {
      issues.push({
        field: `processRequests.${index}.size`,
        message: 'Process sizes must be greater than 0.',
      })
    }
  })

  return createValidationResult(issues)
}

export function assertValidMemoryAllocationInput(
  input: MemoryAllocationInput,
): MemoryAllocationInput {
  const validation = validateMemoryAllocationInput(input)

  if (!validation.valid) {
    throw new MemoryAllocationValidationError(validation.issues)
  }

  return {
    memorySize: input.memorySize,
    existingBlocks: input.existingBlocks.map((block) => ({ ...block })),
    processRequests: input.processRequests.map((request) => ({ ...request })),
  }
}
