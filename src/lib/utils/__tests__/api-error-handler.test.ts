/**
 * Unit tests for API error handler utilities
 * Tests Next.js API route error handling and response formatting
 */

import { describe, test, expect, vi, beforeEach } from 'vitest'
import { NextResponse } from 'next/server'
import { ZodError, z } from 'zod'
import { Prisma } from '@prisma/client'
import {
  handleApiRouteError,
  withErrorHandler,
  validateRequestBody,
  validateParams,
  validateQuery,
  createSuccessResponse,
  createPaginatedResponse
} from '../api-error-handler'
import { AppError, ErrorCode } from '../error'

// Mock Next.js NextResponse
vi.mock('next/server', () => ({
  NextResponse: {
    json: vi.fn((data, options) => ({
      data,
      status: options?.status || 200,
      headers: options?.headers || {}
    }))
  }
}))

describe('API Error Handler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('handleApiError', () => {
    test('should handle ZodError', () => {
      const schema = z.object({
        name: z.string().min(1, 'Name is required'),
        email: z.string().email('Invalid email')
      })

      try {
        schema.parse({ name: '', email: 'invalid' })
      } catch (zodError) {
        const response = handleApiRouteError(zodError, 'test operation')

        expect(NextResponse.json).toHaveBeenCalledWith(
          expect.objectContaining({
            success: false,
            error: 'Validation failed',
            code: ErrorCode.VALIDATION_ERROR,
            details: expect.objectContaining({
              name: 'Name is required',
              email: 'Invalid email'
            })
          }),
          { status: 400 }
        )
      }
    })

    test('should handle Prisma unique constraint violation', () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Unique constraint failed',
        {
          code: 'P2002',
          clientVersion: '4.0.0',
          meta: { target: ['email'] }
        }
      )

      const response = handleApiRouteError(prismaError, 'create user')

      expect(NextResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'A record with this information already exists',
          code: ErrorCode.DUPLICATE_RESOURCE,
          details: expect.objectContaining({
            field: ['email'],
            constraint: 'unique'
          })
        }),
        { status: 409 }
      )
    })

    test('should handle Prisma record not found', () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Record not found',
        {
          code: 'P2025',
          clientVersion: '4.0.0'
        }
      )

      const response = handleApiRouteError(prismaError, 'find user')

      expect(NextResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'The requested record was not found',
          code: ErrorCode.RESOURCE_NOT_FOUND
        }),
        { status: 404 }
      )
    })

    test('should handle Prisma foreign key constraint', () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Foreign key constraint failed',
        {
          code: 'P2003',
          clientVersion: '4.0.0',
          meta: { field_name: 'categoryId' }
        }
      )

      const response = handleApiRouteError(prismaError, 'create asset')

      expect(NextResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'This operation would violate data relationships',
          code: ErrorCode.CONSTRAINT_VIOLATION,
          details: expect.objectContaining({
            field: 'categoryId',
            constraint: 'foreign_key'
          })
        }),
        { status: 400 }
      )
    })

    test('should handle Prisma database unreachable', () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Database unreachable',
        {
          code: 'P1001',
          clientVersion: '4.0.0'
        }
      )

      const response = handleApiRouteError(prismaError, 'connect to database')

      expect(NextResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Database connection failed',
          code: ErrorCode.CONNECTION_ERROR
        }),
        { status: 503 }
      )
    })

    test('should handle Prisma timeout', () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Operation timeout',
        {
          code: 'P1008',
          clientVersion: '4.0.0'
        }
      )

      const response = handleApiRouteError(prismaError, 'query database')

      expect(NextResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Database operation timed out',
          code: ErrorCode.TIMEOUT_ERROR
        }),
        { status: 408 }
      )
    })

    test('should handle unknown Prisma errors', () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Unknown error',
        {
          code: 'P9999',
          clientVersion: '4.0.0'
        }
      )

      const response = handleApiRouteError(prismaError, 'database operation')

      expect(NextResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Database operation failed',
          code: ErrorCode.DATABASE_ERROR,
          details: expect.objectContaining({
            prismaCode: 'P9999'
          })
        }),
        { status: 500 }
      )
    })

    test('should handle Prisma unknown request error', () => {
      const prismaError = new Prisma.PrismaClientUnknownRequestError(
        'Unknown request error',
        { clientVersion: '4.0.0' }
      )

      const response = handleApiRouteError(prismaError, 'database operation')

      expect(NextResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Database operation failed',
          code: ErrorCode.DATABASE_ERROR
        }),
        { status: 500 }
      )
    })

    test('should handle Prisma validation error', () => {
      const prismaError = new Prisma.PrismaClientValidationError(
        'Invalid query',
        { clientVersion: '4.0.0' }
      )

      const response = handleApiRouteError(prismaError, 'validate query')

      expect(NextResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Invalid database query',
          code: ErrorCode.VALIDATION_ERROR
        }),
        { status: 400 }
      )
    })

    test('should handle AppError', () => {
      const appError = new AppError(
        'Custom error',
        ErrorCode.UNAUTHORIZED,
        401,
        true,
        { userId: '123' }
      )

      const response = handleApiRouteError(appError, 'authenticate user')

      expect(NextResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Custom error',
          code: ErrorCode.UNAUTHORIZED,
          details: { userId: '123' }
        }),
        { status: 401 }
      )
    })

    test('should handle generic Error', () => {
      const genericError = new Error('Something went wrong')

      const response = handleApiRouteError(genericError, 'generic operation')

      expect(NextResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Something went wrong',
          code: ErrorCode.INTERNAL_ERROR
        }),
        { status: 500 }
      )
    })
  })

  describe('withErrorHandler', () => {
    test('should wrap handler and catch errors', async () => {
      const handler = vi.fn().mockRejectedValue(new Error('Handler error'))
      const wrappedHandler = withErrorHandler(handler, 'test handler')

      const result = await wrappedHandler('arg1', 'arg2')

      expect(handler).toHaveBeenCalledWith('arg1', 'arg2')
      expect(NextResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Handler error'
        }),
        { status: 500 }
      )
    })

    test('should return handler result on success', async () => {
      const expectedResult = { success: true, data: 'test' }
      const handler = vi.fn().mockResolvedValue(expectedResult)
      const wrappedHandler = withErrorHandler(handler, 'test handler')

      const result = await wrappedHandler('arg1')

      expect(result).toBe(expectedResult)
      expect(handler).toHaveBeenCalledWith('arg1')
    })
  })

  describe('Validation Functions', () => {
    describe('validateRequestBody', () => {
      test('should validate and return parsed body', async () => {
        const schema = z.object({
          name: z.string(),
          age: z.number()
        })

        const mockRequest = {
          json: vi.fn().mockResolvedValue({ name: 'John', age: 30 })
        } as any

        const result = await validateRequestBody(mockRequest, schema)

        expect(result).toEqual({ name: 'John', age: 30 })
        expect(mockRequest.json).toHaveBeenCalled()
      })

      test('should throw AppError for invalid JSON', async () => {
        const schema = z.object({ name: z.string() })
        const mockRequest = {
          json: vi.fn().mockRejectedValue(new SyntaxError('Invalid JSON'))
        } as any

        await expect(validateRequestBody(mockRequest, schema)).rejects.toThrow(AppError)
        await expect(validateRequestBody(mockRequest, schema)).rejects.toThrow('Invalid JSON in request body')
      })

      test('should throw ZodError for invalid data', async () => {
        const schema = z.object({
          name: z.string(),
          age: z.number()
        })

        const mockRequest = {
          json: vi.fn().mockResolvedValue({ name: 'John', age: 'invalid' })
        } as any

        await expect(validateRequestBody(mockRequest, schema)).rejects.toThrow(z.ZodError)
      })
    })

    describe('validateParams', () => {
      test('should validate and return parsed params', () => {
        const schema = z.object({
          id: z.string().uuid()
        })

        const params = { id: '123e4567-e89b-12d3-a456-426614174000' }
        const result = validateParams(params, schema)

        expect(result).toEqual(params)
      })

      test('should throw ZodError for invalid params', () => {
        const schema = z.object({
          id: z.string().uuid()
        })

        const params = { id: 'invalid-uuid' }

        expect(() => validateParams(params, schema)).toThrow(z.ZodError)
      })
    })

    describe('validateQuery', () => {
      test('should validate and return parsed query params', () => {
        const schema = z.object({
          page: z.string().transform(Number),
          limit: z.string().transform(Number).optional()
        })

        const searchParams = new URLSearchParams('page=1&limit=10')
        const result = validateQuery(searchParams, schema)

        expect(result).toEqual({ page: 1, limit: 10 })
      })

      test('should handle array parameters', () => {
        const schema = z.object({
          tags: z.array(z.string())
        })

        const searchParams = new URLSearchParams()
        searchParams.append('tags', 'tag1')
        searchParams.append('tags', 'tag2')

        const result = validateQuery(searchParams, schema)

        expect(result).toEqual({ tags: ['tag1', 'tag2'] })
      })

      test('should handle missing optional parameters', () => {
        const schema = z.object({
          page: z.string().transform(Number),
          search: z.string().optional()
        })

        const searchParams = new URLSearchParams('page=1')
        const result = validateQuery(searchParams, schema)

        expect(result).toEqual({ page: 1 })
      })
    })
  })

  describe('Response Helpers', () => {
    describe('createSuccessResponse', () => {
      test('should create success response with data', () => {
        const data = { id: 1, name: 'Test' }
        const response = createSuccessResponse(data, 'Success message', 201)

        expect(NextResponse.json).toHaveBeenCalledWith(
          expect.objectContaining({
            success: true,
            data,
            message: 'Success message',
            timestamp: expect.any(String)
          }),
          { status: 201 }
        )
      })

      test('should create success response without message', () => {
        const data = { id: 1, name: 'Test' }
        const response = createSuccessResponse(data)

        expect(NextResponse.json).toHaveBeenCalledWith(
          expect.objectContaining({
            success: true,
            data,
            timestamp: expect.any(String)
          }),
          { status: 200 }
        )
      })
    })

    describe('createPaginatedResponse', () => {
      test('should create paginated response', () => {
        const data = [{ id: 1 }, { id: 2 }]
        const pagination = {
          page: 1,
          limit: 10,
          total: 2,
          totalPages: 1,
          hasNext: false,
          hasPrev: false
        }

        const response = createPaginatedResponse(data, pagination, 'Data retrieved')

        expect(NextResponse.json).toHaveBeenCalledWith(
          expect.objectContaining({
            success: true,
            data,
            pagination,
            message: 'Data retrieved',
            timestamp: expect.any(String)
          }),
          { status: 200 }
        )
      })
    })
  })
})
