/**
 * API error handling utilities for Next.js API routes
 * Provides consistent error handling and response formatting
 */

import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { Prisma } from '@prisma/client'
import { 
  AppError, 
  ErrorCode, 
  convertToAppError, 
  formatErrorResponse,
  formatValidationErrors 
} from './error'

/**
 * Handle errors in API routes and return appropriate NextResponse
 */
export function handleApiRouteError(error: unknown, operation: string = 'operation'): NextResponse {
  console.error(`API Error during ${operation}:`, error)
  
  // Handle Zod validation errors
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        success: false,
        error: 'Validation failed',
        code: ErrorCode.VALIDATION_ERROR,
        details: formatValidationErrors(error),
        timestamp: new Date().toISOString(),
      },
      { status: 400 }
    )
  }
  
  // Handle Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return handlePrismaError(error)
  }
  
  if (error instanceof Prisma.PrismaClientUnknownRequestError) {
    return NextResponse.json(
      {
        success: false,
        error: 'Database operation failed',
        code: ErrorCode.DATABASE_ERROR,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    )
  }
  
  if (error instanceof Prisma.PrismaClientValidationError) {
    return NextResponse.json(
      {
        success: false,
        error: 'Invalid database query',
        code: ErrorCode.VALIDATION_ERROR,
        timestamp: new Date().toISOString(),
      },
      { status: 400 }
    )
  }
  
  // Handle custom AppError
  if (error instanceof AppError) {
    return NextResponse.json(
      formatErrorResponse(error),
      { status: error.statusCode }
    )
  }
  
  // Handle generic errors
  const appError = convertToAppError(error)
  return NextResponse.json(
    formatErrorResponse(appError),
    { status: appError.statusCode }
  )
}

/**
 * Handle specific Prisma errors
 */
function handlePrismaError(error: Prisma.PrismaClientKnownRequestError): NextResponse {
  switch (error.code) {
    case 'P2002': // Unique constraint violation
      return NextResponse.json(
        {
          success: false,
          error: 'A record with this information already exists',
          code: ErrorCode.DUPLICATE_RESOURCE,
          details: {
            field: error.meta?.target,
            constraint: 'unique'
          },
          timestamp: new Date().toISOString(),
        },
        { status: 409 }
      )
      
    case 'P2025': // Record not found
      return NextResponse.json(
        {
          success: false,
          error: 'The requested record was not found',
          code: ErrorCode.RESOURCE_NOT_FOUND,
          timestamp: new Date().toISOString(),
        },
        { status: 404 }
      )
      
    case 'P2003': // Foreign key constraint violation
      return NextResponse.json(
        {
          success: false,
          error: 'This operation would violate data relationships',
          code: ErrorCode.CONSTRAINT_VIOLATION,
          details: {
            field: error.meta?.field_name,
            constraint: 'foreign_key'
          },
          timestamp: new Date().toISOString(),
        },
        { status: 400 }
      )
      
    case 'P2014': // Required relation missing
      return NextResponse.json(
        {
          success: false,
          error: 'Required related record is missing',
          code: ErrorCode.VALIDATION_ERROR,
          details: {
            relation: error.meta?.relation_name
          },
          timestamp: new Date().toISOString(),
        },
        { status: 400 }
      )
      
    case 'P1001': // Database unreachable
      return NextResponse.json(
        {
          success: false,
          error: 'Database connection failed',
          code: ErrorCode.CONNECTION_ERROR,
          timestamp: new Date().toISOString(),
        },
        { status: 503 }
      )
      
    case 'P1008': // Operation timeout
      return NextResponse.json(
        {
          success: false,
          error: 'Database operation timed out',
          code: ErrorCode.TIMEOUT_ERROR,
          timestamp: new Date().toISOString(),
        },
        { status: 408 }
      )
      
    default:
      return NextResponse.json(
        {
          success: false,
          error: 'Database operation failed',
          code: ErrorCode.DATABASE_ERROR,
          details: {
            prismaCode: error.code,
            message: error.message
          },
          timestamp: new Date().toISOString(),
        },
        { status: 500 }
      )
  }
}

/**
 * Async error handler wrapper for API routes
 */
export function withErrorHandler<T extends any[], R>(
  handler: (...args: T) => Promise<R>,
  operation: string = 'API operation'
) {
  return async (...args: T): Promise<R | NextResponse> => {
    try {
      return await handler(...args)
    } catch (error) {
      return handleApiRouteError(error, operation)
    }
  }
}

/**
 * Validate request body with Zod schema
 */
export async function validateRequestBody<T>(
  request: Request,
  schema: any
): Promise<T> {
  try {
    const body = await request.json()
    return schema.parse(body)
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new AppError(
        'Invalid JSON in request body',
        ErrorCode.INVALID_INPUT,
        400
      )
    }
    throw error // Re-throw Zod errors to be handled by main error handler
  }
}

/**
 * Validate URL parameters with Zod schema
 */
export function validateParams<T>(
  params: any,
  schema: any
): T {
  return schema.parse(params)
}

/**
 * Validate query parameters with Zod schema
 */
export function validateQuery<T>(
  searchParams: URLSearchParams,
  schema: any
): T {
  const queryObject: Record<string, any> = {}
  
  for (const [key, value] of searchParams.entries()) {
    // Handle array parameters (e.g., ?tags=a&tags=b)
    if (queryObject[key]) {
      if (Array.isArray(queryObject[key])) {
        queryObject[key].push(value)
      } else {
        queryObject[key] = [queryObject[key], value]
      }
    } else {
      queryObject[key] = value
    }
  }
  
  return schema.parse(queryObject)
}

/**
 * Create success response
 */
export function createSuccessResponse<T>(
  data: T,
  message?: string,
  status: number = 200
): NextResponse {
  return NextResponse.json(
    {
      success: true,
      data,
      ...(message && { message }),
      timestamp: new Date().toISOString(),
    },
    { status }
  )
}

/**
 * Create paginated success response
 */
export function createPaginatedResponse<T>(
  data: T[],
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  },
  message?: string
): NextResponse {
  return NextResponse.json(
    {
      success: true,
      data,
      pagination,
      ...(message && { message }),
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  )
}