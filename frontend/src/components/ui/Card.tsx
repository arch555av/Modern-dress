import React from 'react';
import { clsx } from 'clsx';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  bordered?: boolean;
}

const paddingClasses = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export const Card: React.FC<CardProps> = ({
  children,
  hoverable = false,
  padding = 'md',
  bordered = true,
  className,
  ...props
}) => {
  return (
    <div
      className={clsx(
        'bg-zinc-900/40 rounded-sm relative transition-all duration-200',
        bordered && 'border border-zinc-800/80',
        hoverable && 'hover:border-zinc-700 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/40',
        paddingClasses[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
