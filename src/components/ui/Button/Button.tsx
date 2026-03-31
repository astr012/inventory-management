import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-semibold transition-all duration-200 rounded-2xl focus:outline-none focus:ring-4 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed';
    
    const variants = {
      primary: 'bg-[#0071E3] hover:bg-[#0077ED] text-white shadow-lg shadow-[#0071E3]/20 focus:ring-[#0071E3]/20',
      secondary: 'bg-white border border-[#D2D2D7] text-[#1D1D1F] hover:bg-[#F2F2F7] focus:ring-black/5',
      ghost: 'text-[#86868B] hover:bg-[#F2F2F7] hover:text-[#1D1D1F] focus:ring-black/5',
      danger: 'bg-[#FF3B30] hover:bg-[#FF453A] text-white shadow-lg shadow-[#FF3B30]/20 focus:ring-[#FF3B30]/20'
    };

    const sizes = {
      sm: 'px-4 py-2 text-sm gap-1.5',
      md: 'px-6 py-3.5 text-[15px] gap-2',
      lg: 'px-8 py-4 text-[16px] gap-2.5'
    };

    return (
      <button
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        ref={ref}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };