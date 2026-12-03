import React from 'react';
import { clsx } from 'clsx';

export interface SpinnerProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  variant?: 'gold' | 'white' | 'muted';
}

const sizeClasses = {
  xs: 'w-3 h-3 border-[1.5px]',
  sm: 'w-4 h-4 border-2',
  md: 'w-6 h-6 border-2',
  lg: 'w-8 h-8 border-[2.5px]',
  xl: 'w-12 h-12 border-3',
};

const variantClasses = {
  gold: 'border-[#C9A96E]/20 border-t-[#C9A96E]',
  white: 'border-white/20 border-t-white',
  muted: 'border-zinc-700 border-t-zinc-300',
};

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  className,
  variant = 'gold',
}) => {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={clsx(
        'inline-block animate-spin rounded-full',
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
};
