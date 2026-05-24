export interface ValidationIssue {
  field: string
  message: string
}

export interface ValidationResult {
  valid: boolean
  issues: ValidationIssue[]
}

export function createValidationResult(
  issues: ValidationIssue[] = [],
): ValidationResult {
  return {
    valid: issues.length === 0,
    issues,
  }
}

export function mergeValidationResults(
  ...results: ValidationResult[]
): ValidationResult {
  return createValidationResult(results.flatMap((result) => result.issues))
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

export function isInteger(value: unknown): value is number {
  return isFiniteNumber(value) && Number.isInteger(value)
}

export function validateRequired(
  value: unknown,
  field: string,
  label = field,
): ValidationIssue | null {
  if (value === null || value === undefined || value === '') {
    return {
      field,
      message: `${label} is required.`,
    }
  }

  return null
}

export function validateNonEmptyString(
  value: unknown,
  field: string,
  label = field,
): ValidationIssue | null {
  if (!isNonEmptyString(value)) {
    return {
      field,
      message: `${label} must be a non-empty string.`,
    }
  }

  return null
}

export function validateFiniteNumber(
  value: unknown,
  field: string,
  label = field,
): ValidationIssue | null {
  if (!isFiniteNumber(value)) {
    return {
      field,
      message: `${label} must be a finite number.`,
    }
  }

  return null
}

export function validateInteger(
  value: unknown,
  field: string,
  label = field,
): ValidationIssue | null {
  if (!isInteger(value)) {
    return {
      field,
      message: `${label} must be an integer.`,
    }
  }

  return null
}

export function validateNumberRange(
  value: unknown,
  field: string,
  min: number,
  max: number,
  label = field,
): ValidationIssue | null {
  if (!isFiniteNumber(value) || value < min || value > max) {
    return {
      field,
      message: `${label} must be between ${min} and ${max}.`,
    }
  }

  return null
}

export function validateNonEmptyArray(
  value: unknown,
  field: string,
  label = field,
): ValidationIssue | null {
  if (!Array.isArray(value) || value.length === 0) {
    return {
      field,
      message: `${label} must include at least one item.`,
    }
  }

  return null
}
