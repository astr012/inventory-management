import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { DashboardLayout } from './DashboardLayout';

describe('DashboardLayout Component', () => {
  beforeEach(() => {
    cleanup();
  });

  test('renders children content correctly', () => {
    const testContent = 'Test dashboard content';
    
    render(
      <DashboardLayout>
        <div>{testContent}</div>
      </DashboardLayout>
    );
    
    expect(screen.getByText(testContent)).toBeInTheDocument();
  });

  test('renders Header component with correct props', () => {
    const mockOnRefresh = vi.fn();
    const isRefreshing = true;
    
    render(
      <DashboardLayout onRefresh={mockOnRefresh} isRefreshing={isRefreshing}>
        <div>Content</div>
      </DashboardLayout>
    );
    
    // Header should be rendered (check for AetherStock logo)
    expect(screen.getByText('AetherStock')).toBeInTheDocument();
    
    // Check that refresh button shows spinning state
    const refreshButton = screen.getByLabelText('Refresh data');
    const refreshIcon = refreshButton.querySelector('svg');
    expect(refreshIcon).toHaveClass('animate-spin');
  });

  test('applies correct layout structure and styling', () => {
    const { container } = render(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    );
    
    // Check main container classes
    const mainContainer = container.firstChild;
    expect(mainContainer).toHaveClass(
      'min-h-screen',
      'bg-[#F5F5F7]',
      'text-[#1D1D1F]',
      'font-sans',
      'antialiased',
      'selection:bg-[#0071E3]/20'
    );
    
    // Check main content area classes
    const mainContent = container.querySelector('main');
    expect(mainContent).toHaveClass(
      'max-w-7xl',
      'mx-auto',
      'px-4',
      'md:px-8',
      'py-8',
      'md:py-12'
    );
  });

  test('handles responsive design classes correctly', () => {
    const { container } = render(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    );
    
    const mainContent = container.querySelector('main');
    
    // Check responsive padding classes
    expect(mainContent).toHaveClass('px-4', 'md:px-8');
    expect(mainContent).toHaveClass('py-8', 'md:py-12');
  });

  test('passes onRefresh prop to Header component', () => {
    const mockOnRefresh = vi.fn();
    
    render(
      <DashboardLayout onRefresh={mockOnRefresh}>
        <div>Content</div>
      </DashboardLayout>
    );
    
    // Find and click the refresh button
    const refreshButton = screen.getByLabelText('Refresh data');
    refreshButton.click();
    
    expect(mockOnRefresh).toHaveBeenCalledTimes(1);
  });

  test('works without optional props', () => {
    expect(() => {
      render(
        <DashboardLayout>
          <div>Content without props</div>
        </DashboardLayout>
      );
    }).not.toThrow();
    
    expect(screen.getByText('Content without props')).toBeInTheDocument();
  });

  test('renders multiple children correctly', () => {
    render(
      <DashboardLayout>
        <div>First child</div>
        <div>Second child</div>
        <span>Third child</span>
      </DashboardLayout>
    );
    
    expect(screen.getByText('First child')).toBeInTheDocument();
    expect(screen.getByText('Second child')).toBeInTheDocument();
    expect(screen.getByText('Third child')).toBeInTheDocument();
  });

  test('maintains proper component hierarchy', () => {
    const { container } = render(
      <DashboardLayout>
        <div data-testid="content">Content</div>
      </DashboardLayout>
    );
    
    // Check that Header comes before main content
    const nav = container.querySelector('nav');
    const main = container.querySelector('main');
    const content = screen.getByTestId('content');
    
    expect(nav).toBeInTheDocument();
    expect(main).toBeInTheDocument();
    expect(content).toBeInTheDocument();
    
    // Verify hierarchy: nav should come before main
    const allElements = Array.from(container.querySelectorAll('nav, main'));
    expect(allElements[0].tagName).toBe('NAV');
    expect(allElements[1].tagName).toBe('MAIN');
  });
});