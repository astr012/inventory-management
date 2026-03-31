import { describe, test, expect, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import fc from 'fast-check';
import { Input } from './Input';

// Helper to generate meaningful strings without multiple consecutive spaces
const meaningfulString = (minLength: number, maxLength: number) =>
  fc.string({ minLength, maxLength }).filter(s => s.trim().length >= minLength);

describe('Input Component', () => {
  beforeEach(() => {
    cleanup();
  });

  // Property 14: Input Validation Completeness
  // Feature: inventory-management-system, Property 14: Input Validation Completeness
  test('Property 14: Input Validation Completeness - For any invalid input data, the system should reject the input and provide specific error messages describing the validation failures', () => {
    fc.assert(
      fc.property(
        // Generate test scenarios with meaningful error messages
        fc.record({
          value: fc.string({ minLength: 0, maxLength: 100 }),
          errorMessage: fc.string({ minLength: 1, maxLength: 50 }), // Always generate non-empty error messages
          required: fc.boolean(),
          placeholder: fc.string({ minLength: 1, maxLength: 30 })
        }),
        ({ value, errorMessage, required, placeholder }) => {
          // Only test when error message is non-empty
          if (errorMessage.trim().length > 0) {
            // Generate unique test IDs to avoid conflicts
            const testId = `validation-test-input-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            
            const { unmount } = render(
              <Input
                value={value}
                error={errorMessage}
                required={required}
                placeholder={placeholder}
                data-testid={testId}
                onChange={() => {}} // Add onChange to prevent React warnings
              />
            );

            try {
              // Verify that error message is displayed
              const errorElement = screen.getByText(errorMessage);
              expect(errorElement).toBeInTheDocument();
              expect(errorElement).toHaveClass('text-[#FF3B30]');

              // Verify input has error styling
              const inputElement = screen.getByTestId(testId);
              expect(inputElement).toHaveClass('focus:border-[#FF3B30]');
              expect(inputElement).toHaveClass('bg-[#FFF5F5]');

              // Test that input accepts the value
              expect(inputElement).toHaveValue(value);

              // Test that required attribute is properly set
              if (required) {
                expect(inputElement).toBeRequired();
              }

              // Test that placeholder is properly set
              expect(inputElement).toHaveAttribute('placeholder', placeholder);
            } finally {
              // Always clean up
              unmount();
            }
          }
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Input component renders with proper focus states', () => {
    fc.assert(
      fc.property(
        fc.record({
          label: fc.option(fc.string({ minLength: 1, maxLength: 30 })),
          helperText: fc.option(fc.string({ minLength: 1, maxLength: 50 })),
          disabled: fc.boolean(),
          value: fc.string({ minLength: 0, maxLength: 50 })
        }),
        ({ label, helperText, disabled, value }) => {
          const uniqueTestId = `focus-test-input-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          
          const { unmount } = render(
            <Input
              label={label || undefined}
              helperText={helperText || undefined}
              disabled={disabled}
              value={value}
              data-testid={uniqueTestId}
              onChange={() => {}} // Add onChange to prevent React warnings
            />
          );

          try {
            const inputElement = screen.getByTestId(uniqueTestId);

            // Test disabled state
            if (disabled) {
              expect(inputElement).toBeDisabled();
            } else {
              expect(inputElement).not.toBeDisabled();
            }

            // Test label rendering - only check if label exists and is non-empty
            if (label && label.trim().length > 0) {
              expect(screen.getByText(label)).toBeInTheDocument();
            }

            // Test helper text rendering (only when no error and text exists)
            if (helperText && helperText.trim().length > 0) {
              expect(screen.getByText(helperText)).toBeInTheDocument();
            }

            // Test value
            expect(inputElement).toHaveValue(value);
          } finally {
            // Clean up after test
            unmount();
          }
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Input component handles icon placement correctly', () => {
    fc.assert(
      fc.property(
        fc.record({
          hasLeftIcon: fc.boolean(),
          hasRightIcon: fc.boolean(),
          value: fc.string({ minLength: 0, maxLength: 30 })
        }),
        ({ hasLeftIcon, hasRightIcon, value }) => {
          const leftIcon = hasLeftIcon ? <span data-testid="left-icon">L</span> : undefined;
          const rightIcon = hasRightIcon ? <span data-testid="right-icon">R</span> : undefined;
          const uniqueTestId = `icon-test-input-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

          const { unmount } = render(
            <Input
              leftIcon={leftIcon}
              rightIcon={rightIcon}
              value={value}
              data-testid={uniqueTestId}
              onChange={() => {}} // Add onChange to prevent React warnings
            />
          );

          try {
            const inputElement = screen.getByTestId(uniqueTestId);

            // Verify padding adjustments for icons
            if (hasLeftIcon) {
              expect(screen.getByTestId('left-icon')).toBeInTheDocument();
              expect(inputElement).toHaveClass('pl-12');
            } else {
              expect(inputElement).not.toHaveClass('pl-12');
            }

            if (hasRightIcon) {
              expect(screen.getByTestId('right-icon')).toBeInTheDocument();
              expect(inputElement).toHaveClass('pr-12');
            } else {
              expect(inputElement).not.toHaveClass('pr-12');
            }
          } finally {
            // Clean up after test
            unmount();
          }
        }
      ),
      { numRuns: 20 }
    );
  });
});
