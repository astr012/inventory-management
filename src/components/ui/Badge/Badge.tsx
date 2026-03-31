import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'optimal' | 'low' | 'critical' | 'neutral' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'neutral', size = 'md', children, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-bold uppercase tracking-wider transition-all duration-300 rounded-full';
    
    const variants = {
      optimal: 'bg-[#E3F9E5] text-[#1D7A27] ring-1 ring-[#1D7A27]/10',
      low: 'bg-[#FFF4E5] text-[#B76E00] ring-1 ring-[#B76E00]/10',
      critical: 'bg-[#FFE5E5] text-[#C5221F] ring-1 ring-[#C5221F]/10',
      neutral: 'bg-[#F5F5F7] text-[#86868B] ring-1 ring-[#86868B]/10',
      success: 'bg-[#E3F9E5] text-[#1D7A27] ring-1 ring-[#1D7A27]/10',
      warning: 'bg-[#FFF4E5] text-[#B76E00] ring-1 ring-[#B76E00]/10',
      danger: 'bg-[#FFE5E5] text-[#C5221F] ring-1 ring-[#C5221F]/10'
    };

    const sizes = {
      sm: 'px-2 py-0.5 text-[9px]',
      md: 'px-2.5 py-0.5 text-[10px]',
      lg: 'px-3 py-1 text-[11px]'
    };

    return (
      <span
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        ref={ref}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

export { Badge };