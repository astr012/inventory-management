/**
 * Unit tests for ErrorBoundary component
 * Tests error catching, fallback UI, and error reporting
 */

import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ErrorBoundary, useErrorHandler, withErrorBoundary } from '../ErrorBoundary'
import { AppError, ErrorCode } from '@/lib/utils/error'

// Mock console.error to avoid noise in tests
const originalError = console.error
beforeEach(() => {
  console.error = vi.fn()
})

afterEach(() => {
  console.error = originalError
})

// Test component that throws an error
const ThrowError = ({ shouldThrow = false, error }: { shouldThrow?: boolean, error?: Error }) => {
  if (shouldThrow) {
    throw error || new Error('Test error')
  }
  return <div>No error</div>
}

describe('ErrorBoundary', () => {
  test('should render children when no error occurs', () => {
    render(
      <ErrorBoundary>
        <div>Test content</div>
      </ErrorBoundary>
    )

    expect(screen.getByText('Test content')).toBeInTheDocument()
  })

  test('should render default error UI when error occurs', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    )

    expect(screen.getByText('Oops! Something went wrong')).toBeInTheDocument()
    expect(screen.getByText('Something went wrong. Please try again')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try Again' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reload Page' })).toBeInTheDocument()
  })

  test('should render custom fallback UI when provided', () => {
    const customFallback = <div>Custom error message</div>

    render(
      <ErrorBoundary fallback={customFallback}>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    )

    expect(screen.getByText('Custom error message')).toBeInTheDocument()
    expect(screen.queryByText('Oops! Something went wrong')).not.toBeInTheDocument()
  })

  test('should call onError callback when error occurs', () => {
    const onError = vi.fn()

    render(
      <ErrorBoundary onError={onError}>
        <ThrowError shouldThrow={true} error={new Error('Custom error')} />
      </ErrorBoundary>
    )

    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Custom error' }),
      expect.objectContaining({ componentStack: expect.any(String) })
    )
  })

  test('should show user-friendly message for AppError', () => {
    const appError = new AppError('Technical error', ErrorCode.NETWORK_ERROR)

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} error={appError} />
      </ErrorBoundary>
    )

    expect(screen.getByText('Network error occurred. Please try again')).toBeInTheDocument()
  })

  test('should retry when Try Again button is clicked', () => {
    const { rerender } = render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    )

    expect(screen.getByText('Oops! Something went wrong')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Try Again' }))

    // After retry, should render children again
    rerender(
      <ErrorBoundary>
        <ThrowError shouldThrow={false} />
      </ErrorBoundary>
    )

    expect(screen.getByText('No error')).toBeInTheDocument()
  })

  test('should reload page when Reload Page button is clicked', () => {
    // Mock window.location.reload
    const mockReload = vi.fn()
    Object.defineProperty(window, 'location', {
      value: { reload: mockReload },
      writable: true
    })

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    )

    fireEvent.click(screen.getByRole('button', { name: 'Reload Page' }))

    expect(mockReload).toHaveBeenCalled()
  })

  test('should show technical details when showDetails is true', () => {
    const testError = new Error('Detailed error message')
    testError.stack = 'Error stack trace'

    render(
      <ErrorBoundary showDetails={true}>
        <ThrowError shouldThrow={true} error={testError} />
      </ErrorBoundary>
    )

    expect(screen.getByText('Technical Details')).toBeInTheDocument()
    
    // Click to expand details
    fireEvent.click(screen.getByText('Technical Details'))
    
    expect(screen.getByText('Detailed error message')).toBeInTheDocument()
  })

  test('should not show technical details when showDetails is false', () => {
    render(
      <ErrorBoundary showDetails={false}>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    )

    expect(screen.queryByText('Technical Details')).not.toBeInTheDocument()
  })

  test('should log error to console', () => {
    const consoleSpy = vi.spyOn(console, 'error')
    const testError = new Error('Console error')

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} error={testError} />
      </ErrorBoundary>
    )

    expect(consoleSpy).toHaveBeenCalledWith(
      'ErrorBoundary caught an error:',
      testError,
      expect.objectContaining({ componentStack: expect.any(String) })
    )
  })
})

describe('useErrorHandler', () => {
  test('should provide handleError function', () => {
    let errorHandler: any

    const TestComponent = () => {
      errorHandler = useErrorHandler()
      return <div>Test</div>
    }

    render(<TestComponent />)

    expect(errorHandler.handleError).toBeInstanceOf(Function)
  })

  test('should log error when handleError is called', () => {
    const consoleSpy = vi.spyOn(console, 'error')
    let errorHandler: any

    const TestComponent = () => {
      errorHandler = useErrorHandler()
      return <div>Test</div>
    }

    render(<TestComponent />)

    const testError = new Error('Hook error')
    errorHandler.handleError(testError)

    expect(consoleSpy).toHaveBeenCalledWith(
      'Error handled by useErrorHandler:',
      testError,
      undefined
    )
  })
})

describe('withErrorBoundary', () => {
  test('should wrap component with ErrorBoundary', () => {
    const TestComponent = () => <div>Wrapped component</div>
    const WrappedComponent = withErrorBoundary(TestComponent)

    render(<WrappedComponent />)

    expect(screen.getByText('Wrapped component')).toBeInTheDocument()
  })

  test('should catch errors in wrapped component', () => {
    const ErrorComponent = () => {
      throw new Error('Wrapped error')
    }
    const WrappedComponent = withErrorBoundary(ErrorComponent)

    render(<WrappedComponent />)

    expect(screen.getByText('Oops! Something went wrong')).toBeInTheDocument()
  })

  test('should pass errorBoundaryProps to ErrorBoundary', () => {
    const onError = vi.fn()
    const TestComponent = () => <div>Test</div>
    const WrappedComponent = withErrorBoundary(TestComponent, { onError })

    render(<WrappedComponent />)

    // Component should render normally
    expect(screen.getByText('Test')).toBeInTheDocument()
  })

  test('should set correct displayName', () => {
    const TestComponent = () => <div>Test</div>
    TestComponent.displayName = 'TestComponent'
    
    const WrappedComponent = withErrorBoundary(TestComponent)

    expect(WrappedComponent.displayName).toBe('withErrorBoundary(TestComponent)')
  })

  test('should handle component without displayName', () => {
    const TestComponent = () => <div>Test</div>
    const WrappedComponent = withErrorBoundary(TestComponent)

    expect(WrappedComponent.displayName).toBe('withErrorBoundary(TestComponent)')
  })
})