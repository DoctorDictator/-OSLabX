import type {
  ValidationIssue,
  ValidationResult,
} from '../../../core/validation/common'
import {
  createValidationResult,
  isFiniteNumber,
  isNonEmptyString,
} from '../../../core/validation/common'
import type { ProcessInput, SchedulingRunConfig } from './types'

export class SchedulingValidationError extends Error {
  readonly issues: readonly ValidationIssue[]

  constructor(issues: readonly ValidationIssue[]) {
    super(issues.map((issue) => issue.message).join(' '))
    this.name = 'SchedulingValidationError'
    this.issues = issues
  }
}

export function validateSchedulingInput(
  processes: readonly ProcessInput[],
  config: SchedulingRunConfig = {},
): ValidationResult {
  const issues: ValidationIssue[] = []

  if (!Array.isArray(processes) || processes.length === 0) {
    issues.push({
      field: 'processes',
      message: 'At least one process is required.',
    })
  }

  const seenProcessIds = new Set<string>()

  processes.forEach((process, index) => {
    const fieldPrefix = `processes.${index}`
    const normalizedId =
      typeof process.id === 'string' ? process.id.trim() : process.id

    if (!isNonEmptyString(normalizedId)) {
      issues.push({
        field: `${fieldPrefix}.id`,
        message: 'Process ID cannot be empty.',
      })
    } else if (seenProcessIds.has(normalizedId)) {
      issues.push({
        field: `${fieldPrefix}.id`,
        message: `Duplicate process ID "${normalizedId}" is not allowed.`,
      })
    } else {
      seenProcessIds.add(normalizedId)
    }

    if (!isFiniteNumber(process.arrivalTime) || process.arrivalTime < 0) {
      issues.push({
        field: `${fieldPrefix}.arrivalTime`,
        message: 'Arrival time must be greater than or equal to 0.',
      })
    }

    if (!isFiniteNumber(process.burstTime) || process.burstTime <= 0) {
      issues.push({
        field: `${fieldPrefix}.burstTime`,
        message: 'Burst time must be greater than 0.',
      })
    }

    if (config.requirePriority && !isFiniteNumber(process.priority)) {
      issues.push({
        field: `${fieldPrefix}.priority`,
        message: 'Priority is required for priority scheduling.',
      })
    }
  })

  if (
    config.requireTimeQuantum &&
    (!isFiniteNumber(config.timeQuantum) || config.timeQuantum <= 0)
  ) {
    issues.push({
      field: 'timeQuantum',
      message:
        'Time quantum is required for Round Robin and must be greater than 0.',
    })
  }

  return createValidationResult(issues)
}

export function assertValidSchedulingInput(
  processes: readonly ProcessInput[],
  config: SchedulingRunConfig = {},
): ProcessInput[] {
  const validation = validateSchedulingInput(processes, config)

  if (!validation.valid) {
    throw new SchedulingValidationError(validation.issues)
  }

  return normalizeProcesses(processes)
}

export function normalizeProcesses(
  processes: readonly ProcessInput[],
): ProcessInput[] {
  return processes.map((process) => ({
    ...process,
    id: process.id.trim(),
  }))
}
