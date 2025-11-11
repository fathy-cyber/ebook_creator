import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'default';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className,
  children,
  disabled,
  ...props
}) => {
  const sizeStyles = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-14 px-lg text-body',
    lg: 'h-16 px-xl text-large',
  };
  
  const baseStyles = 'rounded-md font-semibold transition-all duration-normal';
  
  const variantStyles = {
    primary: 'bg-primary-500 text-white hover:bg-primary-600 hover:-translate-y-0.5 hover:shadow-card-hover active:scale-98 disabled:bg-neutral-200 disabled:text-neutral-500',
    secondary: 'bg-transparent text-neutral-700 border-2 border-neutral-200 hover:bg-background-hover hover:border-neutral-300 active:border-primary-500',
    outline: 'bg-transparent text-neutral-700 border border-neutral-300 hover:bg-neutral-50 active:bg-neutral-100',
    ghost: 'bg-transparent text-neutral-700 hover:bg-neutral-100 active:bg-neutral-200',
    default: 'bg-primary-500 text-white hover:bg-primary-600 active:bg-primary-700',
  };

  return (
    <button
      className={cn(baseStyles, sizeStyles[size], variantStyles[variant], className)}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center justify-center gap-2">
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          {typeof children === 'string' && children.includes('Generate') ? 'Generating...' : 'Loading...'}
        </span>
      ) : (
        children
      )}
    </button>
  );
};
