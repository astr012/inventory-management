/**
 * Error display components for showing user-friendly error messages
 * Provides consistent error UI throughout the application
 */

'use client'

import React from 'react'
import { cn } from '@/lib/utils/cn'
import { Button } from '../Button'
import { Card } from '../Card'
import { getUserFriendlyMessage, ErrorCode } from '@/lib/utils/error'

export interface ErrorDisplayProps {
  error: Error | string | null
  title?: string
  description?: string
  showRetry?: boolean
  onRetry?: () => void
  retryText?: string
  className?: string
  variant?: 'inline' | 'card' | 'banner'
  size?: 'sm' | 'md' | 'lg'
}

const variantClasses = {
  inline: 'p-3 rounded-md border',
  card: 'p-6 rounded-lg shadow-sm border',
  banner: 'p-4 rounded-md border-l-4'
}

const sizeClasses = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg'
}

export function ErrorDisplay({
  error,
  title,
  description,
  showRetry = false,
  onRetry,
  retryText = 'Try Again',
  className,
  variant = 'inline',
  size = 'md'
}: ErrorDisplayProps) {
  if (!error) return null

  const errorMessage = typeof error === 'string' ? error : getUserFriendlyMessage(error)
  const displayTitle = title || 'Something went wrong'
  const displayDescription = description || errorMessage

  const baseClasses = cn(
    'bg-red-50 border-red-200 text-red-800',
    variantClasses[variant],
    sizeClasses[size],
    variant === 'banner' && 'border-l-red-500',
    className
  )

  return (
    <div className={baseClasses}>
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <svg 
            className="w-5 h-5 text-red-400" 
            fill="currentColor" 
            viewBox="0 0 20 20"
          >
            <path 
              fillRule="evenodd" 
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" 
              clipRule="evenodd" 
            />
          </svg>
        </div>
        
        <div className="ml-3 flex-1">
          <h3 className="font-medium">{displayTitle}</h3>
          {displayDescription && (
            <p className="mt-1 text-sm opacity-90">{displayDescription}</p>
          )}
          
          {showRetry && onRetry && (
            <div className="mt-3">
              <Button
                onClick={onRetry}
                variant="secondary"
                size="sm"
                className="bg-red-100 text-red-800 hover:bg-red-200 border-red-300"
              >
                {retryText}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Inline error message for form fields
export interface FieldErrorProps {
  error?: string
  className?: string
}

export function FieldError({ error, className }: FieldErrorProps) {
  if (!error) return null

  return (
    <p className={cn('text-sm text-red-600 mt-1', className)}>
      {error}
    </p>
  )
}

// Error alert for notifications
export interface ErrorAlertProps {
  error: Error | string | null
  onDismiss?: () => void
  autoHide?: boolean
  hideDelay?: number
  className?: string
}

export function ErrorAlert({ 
  error, 
  onDismiss, 
  autoHide = false, 
  hideDelay = 5000,
  className 
}: ErrorAlertProps) {
  const [isVisible, setIsVisible] = React.useState(!!error)

  React.useEffect(() => {
    if (error) {
      setIsVisible(true)
      
      if (autoHide) {
        const timer = setTimeout(() => {
          setIsVisible(false)
          onDismiss?.()
        }, hideDelay)
        
        return () => clearTimeout(timer)
      }
    } else {
      setIsVisible(false)
    }
  }, [error, autoHide, hideDelay, onDismiss])

  if (!error || !isVisible) return null

  const errorMessage = typeof error === 'string' ? error : getUserFriendlyMessage(error)

  return (
    <div className={cn(
      'fixed top-4 right-4 max-w-md z-50 animate-in slide-in-from-top-2',
      className
    )}>
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 shadow-lg">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg 
              className="w-5 h-5 text-red-400" 
              fill="currentColor" 
              viewBox="0 0 20 20"
            >
              <path 
                fillRule="evenodd" 
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" 
                clipRule="evenodd" 
              />
            </svg>
          </div>
          
          <div className="ml-3 flex-1">
            <p className="text-sm font-medium text-red-800">
              {errorMessage}
            </p>
          </div>
          
          {onDismiss && (
            <div className="ml-auto pl-3">
              <button
                onClick={() => {
                  setIsVisible(false)
                  onDismiss()
                }}
                className="inline-flex text-red-400 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-red-50 rounded-md"
              >
                <span className="sr-only">Dismiss</span>
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path 
                    fillRule="evenodd" 
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" 
                    clipRule="evenodd" 
                  />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Empty state with error context
export interface ErrorEmptyStateProps {
  title?: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
  icon?: React.ReactNode
  className?: string
}

export function ErrorEmptyState({
  title = 'Something went wrong',
  description = 'We encountered an error while loading this content.',
  action,
  icon,
  className
}: ErrorEmptyStateProps) {
  const defaultIcon = (
    <svg 
      className="w-12 h-12 text-gray-400" 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24"
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        strokeWidth={1.5} 
        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" 
      />
    </svg>
  )

  return (
    <div className={cn('text-center py-12', className)}>
      <div className="mb-4">
        {icon || defaultIcon}
      </div>
      
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        {title}
      </h3>
      
      <p className="text-gray-600 mb-6 max-w-md mx-auto">
        {description}
      </p>
      
      {action && (
        <Button
          onClick={action.onClick}
          variant="primary"
        >
          {action.label}
        </Button>
      )}
    </div>
  )
}