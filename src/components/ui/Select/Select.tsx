import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils/cn';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  placeholder?: string;
  label?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  className?: string;
  onChange?: (value: string) => void;
}

const Select = React.forwardRef<HTMLButtonElement, SelectProps>(
  ({ 
    options, 
    value, 
    placeholder = "Select an option", 
    label, 
    error, 
    helperText, 
    disabled = false,
    className,
    onChange 
  }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedOption, setSelectedOption] = useState<SelectOption | null>(
      options.find(option => option.value === value) || null
    );
    const selectRef = useRef<HTMLDivElement>(null);
    const hasError = !!error;

    // Update selected option when value prop changes
    useEffect(() => {
      const option = options.find(option => option.value === value) || null;
      setSelectedOption(option);
    }, [value, options]);

    // Close dropdown when clicking outside
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };

      if (isOpen) {
        document.addEventListener('mousedown', handleClickOutside);
      }

      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, [isOpen]);

    const handleSelect = (option: SelectOption) => {
      if (option.disabled) return;
      
      setSelectedOption(option);
      setIsOpen(false);
      onChange?.(option.value);
    };

    const toggleDropdown = () => {
      if (!disabled) {
        setIsOpen(!isOpen);
      }
    };

    const buttonStyles = cn(
      'w-full bg-[#F5F5F7] border border-transparent rounded-2xl py-4 px-6 text-[16px] font-medium outline-none transition-all text-left flex items-center justify-between',
      'focus:bg-white focus:ring-4 focus:ring-[#0071E3]/5',
      hasError 
        ? 'focus:border-[#FF3B30] focus:ring-[#FF3B30]/5 bg-[#FFF5F5] border-[#FF3B30]/20' 
        : 'focus:border-[#0071E3]',
      disabled && 'opacity-50 cursor-not-allowed',
      !selectedOption && 'text-[#D2D2D7]',
      className
    );

    const dropdownStyles = cn(
      'absolute top-full left-0 right-0 mt-2 bg-white border border-[#D2D2D7] rounded-2xl shadow-lg z-50 max-h-60 overflow-y-auto',
      'animate-in fade-in slide-in-from-top-2 duration-200'
    );

    return (
      <div className="space-y-2">
        {label && (
          <label className="text-[11px] font-bold text-[#86868B] uppercase tracking-[0.2em] ml-1">
            {label}
          </label>
        )}
        <div className="relative" ref={selectRef}>
          <button
            ref={ref}
            type="button"
            className={buttonStyles}
            onClick={toggleDropdown}
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
          >
            <span className={selectedOption ? 'text-[#1D1D1F]' : 'text-[#D2D2D7]'}>
              {selectedOption ? selectedOption.label : placeholder}
            </span>
            <svg 
              className={cn(
                'w-5 h-5 text-[#86868B] transition-transform duration-200',
                isOpen && 'rotate-180'
              )}
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {isOpen && (
            <div className={dropdownStyles}>
              {options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={cn(
                    'w-full px-6 py-3 text-left text-[15px] font-medium transition-colors first:rounded-t-2xl last:rounded-b-2xl',
                    option.disabled 
                      ? 'text-[#D2D2D7] cursor-not-allowed' 
                      : 'text-[#1D1D1F] hover:bg-[#F2F2F7]',
                    selectedOption?.value === option.value && 'bg-[#0071E3]/5 text-[#0071E3]'
                  )}
                  onClick={() => handleSelect(option)}
                  disabled={option.disabled}
                >
                  {option.label}
                </button>
              ))}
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

Select.displayName = 'Select';

export { Select };