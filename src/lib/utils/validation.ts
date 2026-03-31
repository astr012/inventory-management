import { ZodError } from 'zod'

/**
 * Extract validation error messages from Zod error
 */
export function getValidationErrors(error: ZodError): Record<string, string> {
  const errors: Record<string, string> = {}
  
  error.issues.forEach((err) => {
    const path = err.path.join('.')
    errors[path] = err.message
  })
  
  return errors
}

/**
 * Format validation error for API response
 */
export function formatValidationError(error: ZodError): {
  error: string
  message: string
  details: Record<string, string>
} {
  return {
    error: 'Validation Error',
    message: 'The provided data is invalid',
    details: getValidationErrors(error),
  }
}

/**
 * Check if a string is a valid email
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Sanitize string input (remove dangerous characters)
 */
export function sanitizeString(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/['"]/g, '') // Remove quotes that could break SQL
}

/**
 * Validate and normalize SKU format
 */
export function validateSKU(sku: string): boolean {
  // SKU should be alphanumeric with hyphens, 3-20 characters
  const skuRegex = /^[A-Z0-9-]{3,20}$/
  return skuRegex.test(sku.toUpperCase())
}