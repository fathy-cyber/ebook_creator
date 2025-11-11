import React from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  label?: string;
  error?: string;
  isTextarea?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  isTextarea = false,
  className,
  ...props
}) => {
  const baseStyles = 'w-full px-sm bg-white border border-neutral-200 rounded-md text-body text-neutral-900 placeholder:text-neutral-500 transition-all duration-fast focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:bg-neutral-100 disabled:text-neutral-500';
  
  const inputStyles = cn(
    baseStyles,
    isTextarea ? 'min-h-[200px] py-sm resize-y' : 'h-14',
    error && 'border-error',
    className
  );

  return (
    <div className="w-full">
      {label && (
        <label className="block text-small text-neutral-700 mb-2 font-medium">
          {label}
        </label>
      )}
      {isTextarea ? (
        <textarea className={inputStyles} {...props as React.TextareaHTMLAttributes<HTMLTextAreaElement>} />
      ) : (
        <input className={inputStyles} {...props as React.InputHTMLAttributes<HTMLInputElement>} />
      )}
      {error && (
        <p className="mt-2 text-small text-error">{error}</p>
      )}
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  options,
  className,
  ...props
}) => {
  const baseStyles = 'w-full h-14 px-sm bg-white border border-neutral-200 rounded-md text-body text-neutral-900 transition-all duration-fast focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 appearance-none bg-[url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3e%3cpolyline points=\'6 9 12 15 18 9\'%3e%3c/polyline%3e%3c/svg%3e")] bg-[length:20px_20px] bg-[right_12px_center] bg-no-repeat pr-10';

  return (
    <div className="w-full">
      {label && (
        <label className="block text-small text-neutral-700 mb-2 font-medium">
          {label}
        </label>
      )}
      <select className={cn(baseStyles, error && 'border-error', className)} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="mt-2 text-small text-error">{error}</p>
      )}
    </div>
  );
};
