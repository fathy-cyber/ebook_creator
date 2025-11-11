import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  interactive = false,
  onClick,
}) => {
  const baseStyles = 'bg-background-surface rounded-lg shadow-card border border-neutral-100';
  const interactiveStyles = interactive
    ? 'cursor-pointer transition-all duration-slow hover:-translate-y-1 hover:scale-[1.02] hover:shadow-card-hover'
    : '';

  return (
    <div
      className={cn(baseStyles, interactiveStyles, className)}
      onClick={onClick}
    >
      {children}
    </div>
  );
};
