import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, leftIcon, rightIcon, ...props }, ref) => {
    const hasError = !!error;
    
    const inputStyles = cn(
      'w-full bg-[#F5F5F7] border border-transparent rounded-2xl py-4 px-6 text-[16px] font-medium outline-none transition-all placeholder:text-[#D2D2D7]',
      'focus:bg-white focus:ring-4 focus:ring-[#0071E3]/5',
      leftIcon && 'pl-12',
      rightIcon && 'pr-12',
      hasError 
        ? 'focus:border-[#FF3B30] focus:ring-[#FF3B30]/5 bg-[#FFF5F5] border-[#FF3B30]/20' 
        : 'focus:border-[#0071E3]',
      className
    );

    return (
      <div className="space-y-2">
        {label && (
          <label className="text-[11px] font-bold text-[#86868B] uppercase tracking-[0.2em] ml-1">
            {label}
          </label>
        )}
        <div className="relative group">
          {leftIcon && (
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#86868B] group-focus-within:text-[#0071E3] transition-colors">
              {leftIcon}
            </div>
          )}
          <input
            className={inputStyles}
            ref={ref}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[#86868B] group-focus-within:text-[#0071E3] transition-colors">
              {rightIcon}
            </div>
          )}
        </div>
        {error && (
          <p className="text-[#FF3B30] text-[12px] font-medium ml-1 flex items-center gap-1">
            <span className="w-1 h-1 bg-[#FF3B30] rounded-full"></span>
            {error}
          </p>
        )}
        {helperText && !error && (
          <p className="text-[#86868B] text-[12px] font-medium ml-1">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };