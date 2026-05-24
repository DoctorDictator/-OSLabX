import type {
  ValidationIssue,
  ValidationResult,
} from '../../../core/validation/common'
import {
  createValidationResult,
  isInteger,
  isNonEmptyString,
} from '../../../core/validation/common'
import type { BankerInput } from './types'

export function validateBankerInput(input: BankerInput): ValidationResult {
  const issues: ValidationIssue[] = []

  validateIds(input.processIds, 'processIds', 'Process ID', issues)
  validateIds(input.resourceIds, 'resourceIds', 'Resource ID', issues)

  const processCount = Array.isArray(input.processIds)
    ? input.processIds.length
    : 0
  const resourceCount = Array.isArray(input.resourceIds)
    ? input.resourceIds.length
    : 0

  validateMatrixDimensions(
    input.allocation,
    'allocation',
    processCount,
    resourceCount,
    issues,
  )
  validateMatrixDimensions(
    input.maximum,
    'maximum',
    processCount,
    resourceCount,
    issues,
  )
  validateVectorDimensions(input.available, 'available', resourceCount, issues)

  validateMatrixValues(input.allocation, 'allocation', issues)
  validateMatrixValues(input.maximum, 'maximum', issues)
  validateVectorValues(input.available, 'available', issues)
  validateMaximumCoversAllocation(input, issues)

  return createValidationResult(issues)
}

export function validateResourceRequest(
  input: BankerInput,
  processId: string,
  request: readonly number[],
): ValidationResult {
  const issues = [...validateBankerInput(input).issues]
  const processIndex = input.processIds.indexOf(processId)

  if (!isNonEmptyString(processId)) {
    issues.push({
      field: 'processId',
      message: 'Process ID cannot be empty.',
    })
  } else if (processIndex === -1) {
    issues.push({
      field: 'processId',
      message: `Process "${processId}" was not found.`,
    })
  }

  if (!Array.isArray(request) || request.length !== input.resourceIds.length) {
    issues.push({
      field: 'request',
      message: 'Request vector size must match resource count.',
    })
  }

  request.forEach((value, index) => {
    if (!isInteger(value) || value < 0) {
      issues.push({
        field: `request.${index}`,
        message: 'Request values must be integers greater than or equal to 0.',
      })
    }
  })

  return createValidationResult(issues)
}

function validateIds(
  ids: readonly string[],
  field: string,
  label: string,
  issues: ValidationIssue[],
): void {
  if (!Array.isArray(ids) || ids.length === 0) {
    issues.push({
      field,
      message: `${label}s are required.`,
    })
    return
  }

  const seenIds = new Set<string>()

  ids.forEach((id, index) => {
    const normalizedId = typeof id === 'string' ? id.trim() : id

    if (!isNonEmptyString(normalizedId)) {
      issues.push({
        field: `${field}.${index}`,
        message: `${label} cannot be empty.`,
      })
      return
    }

    if (seenIds.has(normalizedId)) {
      issues.push({
        field: `${field}.${index}`,
        message: `Duplicate ${label.toLowerCase()} "${normalizedId}" is not allowed.`,
      })
      return
    }

    seenIds.add(normalizedId)
  })
}

function validateMatrixDimensions(
  matrix: readonly number[][],
  field: string,
  processCount: number,
  resourceCount: number,
  issues: ValidationIssue[],
): void {
  if (!Array.isArray(matrix) || matrix.length !== processCount) {
    issues.push({
      field,
      message: `${field} matrix row count must match process count.`,
    })
    return
  }

  matrix.forEach((row, rowIndex) => {
    if (!Array.isArray(row) || row.length !== resourceCount) {
      issues.push({
        field: `${field}.${rowIndex}`,
        message: `${field} row ${rowIndex + 1} size must match resource count.`,
      })
    }
  })
}

function validateVectorDimensions(
  vector: readonly number[],
  field: string,
  resourceCount: number,
  issues: ValidationIssue[],
): void {
  if (!Array.isArray(vector) || vector.length !== resourceCount) {
    issues.push({
      field,
      message: `${field} vector size must match resource count.`,
    })
  }
}

function validateMatrixValues(
  matrix: readonly number[][],
  field: string,
  issues: ValidationIssue[],
): void {
  if (!Array.isArray(matrix)) {
    return
  }

  matrix.forEach((row, rowIndex) => {
    if (!Array.isArray(row)) {
      return
    }

    row.forEach((value, columnIndex) => {
      if (!isInteger(value) || value < 0) {
        issues.push({
          field: `${field}.${rowIndex}.${columnIndex}`,
          message: `${field} values must be integers greater than or equal to 0.`,
        })
      }
    })
  })
}

function validateVectorValues(
  vector: readonly number[],
  field: string,
  issues: ValidationIssue[],
): void {
  if (!Array.isArray(vector)) {
    return
  }

  vector.forEach((value, index) => {
    if (!isInteger(value) || value < 0) {
      issues.push({
        field: `${field}.${index}`,
        message: `${field} values must be integers greater than or equal to 0.`,
      })
    }
  })
}

function validateMaximumCoversAllocation(
  input: BankerInput,
  issues: ValidationIssue[],
): void {
  if (!Array.isArray(input.maximum) || !Array.isArray(input.allocation)) {
    return
  }

  input.maximum.forEach((maximumRow, rowIndex) => {
    const allocationRow = input.allocation[rowIndex]

    if (!Array.isArray(maximumRow) || !Array.isArray(allocationRow)) {
      return
    }

    maximumRow.forEach((maximumValue, columnIndex) => {
      const allocationValue = allocationRow[columnIndex]

      if (
        isInteger(maximumValue) &&
        isInteger(allocationValue) &&
        maximumValue < allocationValue
      ) {
        issues.push({
          field: `maximum.${rowIndex}.${columnIndex}`,
          message:
            'Maximum demand must be greater than or equal to allocation for every cell.',
        })
      }
    })
  })
}
