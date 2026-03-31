import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Header } from './Header';

describe('Header Component', () => {
  beforeEach(() => {
    cleanup();
  });

  test('renders logo and navigation elements correctly', () => {
    render(<Header />);
    
    // Check logo elements
    expect(screen.getByText('AetherStock')).toBeInTheDocument();
    
    // Check navigation links (desktop only)
    expect(screen.getByText('Inventory')).toBeInTheDocument();
    expect(screen.getByText('Analytics')).toBeInTheDocument();
    expect(screen.getByText('Logistics')).toBeInTheDocument();
    
    // Check action buttons
    expect(screen.getByLabelText('Refresh data')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'User profile' })).toBeInTheDocument();
  });

  test('calls onRefresh when refresh button is clicked', () => {
    const mockOnRefresh = vi.fn();
    render(<Header onRefresh={mockOnRefresh} />);
    
    const refreshButton = screen.getByLabelText('Refresh data');
    fireEvent.click(refreshButton);
    
    expect(mockOnRefresh).toHaveBeenCalledTimes(1);
  });

  test('shows spinning animation when isRefreshing is true', () => {
    render(<Header isRefreshing={true} />);
    
    const refreshButton = screen.getByLabelText('Refresh data');
    const refreshIcon = refreshButton.querySelector('svg');
    
    expect(refreshIcon).toHaveClass('animate-spin');
  });

  test('does not show spinning animation when isRefreshing is false', () => {
    render(<Header isRefreshing={false} />);
    
    const refreshButton = screen.getByLabelText('Refresh data');
    const refreshIcon = refreshButton.querySelector('svg');
    
    expect(refreshIcon).not.toHaveClass('animate-spin');
  });

  test('renders notification bell with indicator', () => {
    render(<Header />);
    
    // Check for notification bell by finding the button with Bell icon
    const buttons = screen.getAllByRole('button');
    const bellButton = buttons.find(button => 
      button.querySelector('svg.lucide-bell')
    );
    expect(bellButton).toBeInTheDocument();
    
    // Check for notification indicator (red dot)
    const indicator = bellButton?.querySelector('.bg-\\[\\#FF3B30\\]');
    expect(indicator).toBeInTheDocument();
    expect(indicator).toHaveClass('animate-pulse');
  });

  test('applies responsive classes correctly', () => {
    const { container } = render(<Header />);
    
    // Check responsive padding on nav
    const nav = container.querySelector('nav');
    expect(nav).toHaveClass('px-4', 'md:px-8');
    
    // Check navigation links are hidden on mobile
    const navLinks = container.querySelector('.hidden.md\\:flex');
    expect(navLinks).toBeInTheDocument();
    
    // Check divider is hidden on mobile
    const divider = container.querySelector('.hidden.md\\:block');
    expect(divider).toBeInTheDocument();
  });

  test('handles missing onRefresh prop gracefully', () => {
    render(<Header />);
    
    const refreshButton = screen.getByLabelText('Refresh data');
    
    // Should not throw error when clicked without onRefresh prop
    expect(() => {
      fireEvent.click(refreshButton);
    }).not.toThrow();
  });

  test('applies correct styling classes', () => {
    const { container } = render(<Header />);
    
    const nav = container.querySelector('nav');
    expect(nav).toHaveClass(
      'sticky',
      'top-0',
      'z-40',
      'bg-white/75',
      'backdrop-blur-2xl',
      'border-b',
      'border-[#E5E5E7]/50'
    );
  });

  test('user profile image has correct attributes', () => {
    render(<Header />);
    
    const profileImage = screen.getByRole('img', { name: 'User profile' });
    expect(profileImage).toHaveAttribute('src', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix');
    expect(profileImage).toHaveClass('w-full', 'h-full', 'object-cover');
  });
});