/**
 * Unit tests for API client with error handling and retry mechanisms
 * Tests network error handling, retry logic, and loading states
 */

import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { ApiClient } from '../api-client'
import { ErrorCode } from '../error'

// Mock fetch globally
const mockFetch = vi.fn()
global.fetch = mockFetch

describe('API Client', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('ApiClient', () => {
    let client: ApiClient

    beforeEach(() => {
      client = new ApiClient({
        baseUrl: 'https://api.example.com',
        timeout: 5000
      })
    })

    test('should make successful GET request', async () => {
      const mockResponse = {
        success: true,
        data: { id: 1, name: 'Test' }
      }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Map([['content-type', 'application/json']]),
        json: () => Promise.resolve(mockResponse)
      })

      const result = await client.get('/test')

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/test',
        expect.objectContaining({
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        })
      )
      expect(result).toEqual(mockResponse)
    })

    test('should make successful POST request', async () => {
      const requestData = { name: 'New Item' }
      const mockResponse = {
        success: true,
        data: { id: 1, ...requestData }
      }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        headers: new Map([['content-type', 'application/json']]),
        json: () => Promise.resolve(mockResponse)
      })

      const result = await client.post('/items', requestData)

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/items',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(requestData),
          headers: { 'Content-Type': 'application/json' }
        })
      )
      expect(result).toEqual(mockResponse)
    })

    test('should handle HTTP error responses', async () => {
      const errorResponse = {
        error: 'Not found',
        code: 'RESOURCE_NOT_FOUND'
      }

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        headers: new Map([['content-type', 'application/json']]),
        json: () => Promise.resolve(errorResponse)
      })

      const result = await client.get('/nonexistent')

      expect(result.success).toBe(false)
      expect(result.error).toBe('Not found')
      expect(result.code).toBe(ErrorCode.RESOURCE_NOT_FOUND)
    })

    test('should handle network errors', async () => {
      mockFetch.mockRejectedValueOnce(new TypeError('fetch failed'))

      const result = await client.get('/test')

      expect(result.success).toBe(false)
      expect(result.error).toContain('Network connection failed')
      expect(result.code).toBe(ErrorCode.NETWORK_ERROR)
    })

    test('should handle timeout errors', async () => {
      mockFetch.mockImplementationOnce(() => 
        new Promise((resolve) => {
          setTimeout(() => resolve({
            ok: true,
            json: () => Promise.resolve({ success: true })
          }), 10000)
        })
      )

      const resultPromise = client.get('/slow', { timeout: 1000 })
      
      // Fast-forward time to trigger timeout
      vi.advanceTimersByTime(1000)
      
      const result = await resultPromise

      expect(result.success).toBe(false)
      expect(result.error).toBe('Request timed out')
      expect(result.code).toBe(ErrorCode.TIMEOUT_ERROR)
    })

    test('should not retry non-retryable errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        headers: new Map([['content-type', 'application/json']]),
        json: () => Promise.resolve({ error: 'Validation failed' })
      })

      const result = await client.get('/test')

      expect(mockFetch).toHaveBeenCalledTimes(1)
      expect(result.success).toBe(false)
    })

    test('should skip retry when requested', async () => {
      mockFetch.mockRejectedValueOnce(new TypeError('fetch failed'))

      const result = await client.get('/test', { skipRetry: true })

      expect(mockFetch).toHaveBeenCalledTimes(1)
      expect(result.success).toBe(false)
    })
  })

  describe('Error Code Mapping', () => {
    let client: ApiClient

    beforeEach(() => {
      client = new ApiClient()
    })

    const testCases = [
      { status: 400, expectedCode: ErrorCode.VALIDATION_ERROR },
      { status: 401, expectedCode: ErrorCode.UNAUTHORIZED },
      { status: 403, expectedCode: ErrorCode.FORBIDDEN },
      { status: 404, expectedCode: ErrorCode.RESOURCE_NOT_FOUND },
      { status: 409, expectedCode: ErrorCode.DUPLICATE_RESOURCE },
      { status: 408, expectedCode: ErrorCode.TIMEOUT_ERROR },
      { status: 422, expectedCode: ErrorCode.INVALID_INPUT },
      { status: 503, expectedCode: ErrorCode.SERVICE_UNAVAILABLE },
      { status: 500, expectedCode: ErrorCode.INTERNAL_ERROR },
      { status: 418, expectedCode: ErrorCode.NETWORK_ERROR }, // Unusual status code
    ]

    testCases.forEach(({ status, expectedCode }) => {
      test(`should map HTTP ${status} to ${expectedCode}`, async () => {
        mockFetch.mockResolvedValueOnce({
          ok: false,
          status,
          statusText: 'Error',
          headers: new Map([['content-type', 'application/json']]),
          json: () => Promise.resolve({ error: 'Error occurred' })
        })

        const result = await client.get('/test')
        expect(result.code).toBe(expectedCode)
      })
    })
  })
})