import React, { useEffect } from 'react';
import { cn } from '@/lib/utils/cn';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  position?: 'center' | 'right';
  className?: string;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = 'md',
  position = 'center',
  className
}) => {
  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };

  const positions = {
    center: 'items-center justify-center p-4',
    right: 'justify-end'
  };

  const modalStyles = {
    center: cn(
      'relative bg-white rounded-[32px] shadow-[0_20px_60px_rgba(0,0,0,0.15)] p-8 w-full',
      'animate-in fade-in zoom-in-95 duration-300',
      sizes[size]
    ),
    right: cn(
      'relative h-full w-full max-w-[520px] bg-white shadow-[-20px_0_60px_rgba(0,0,0,0.1)] p-12 flex flex-col',
      'animate-in slide-in-from-right-full duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]'
    )
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className={cn('flex w-full', positions[position])}>
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-black/10 backdrop-blur-sm animate-in fade-in duration-300" 
          onClick={onClose}
        />
        
        {/* Modal Content */}
        <div className={cn(modalStyles[position], className)}>
          {(title || description) && (
            <div className={cn(
              'mb-8',
              position === 'right' ? 'mb-16' : 'mb-6'
            )}>
              <div className="flex justify-between items-start">
                <div>
                  {title && (
                    <h2 className={cn(
                      'font-semibold tracking-tight text-[#1D1D1F]',
                      position === 'right' ? 'text-[28px]' : 'text-[24px]'
                    )}>
                      {title}
                    </h2>
                  )}
                  {description && (
                    <p className="text-[#86868B] text-[15px] font-medium mt-1">
                      {description}
                    </p>
                  )}
                </div>
                <button 
                  onClick={onClose}
                  className="p-3 text-[#86868B] hover:bg-[#F2F2F7] rounded-full transition-all active:scale-90"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 6L6 18M6 6l12 12"/>
                  </svg>
                </button>
              </div>
            </div>
          )}
          
          <div className={position === 'right' ? 'flex-1' : ''}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export { Modal };