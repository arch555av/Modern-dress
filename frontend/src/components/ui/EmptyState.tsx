import React from 'react';
import { clsx } from 'clsx';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}) => {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center text-center p-8 sm:p-12 border border-dashed border-zinc-800 rounded-sm bg-zinc-900/20 max-w-lg mx-auto',
        className
      )}
    >
      {icon && (
        <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 mb-4">
          {icon}
        </div>
      )}
      <h4 className="font-serif text-lg font-medium text-zinc-200">{title}</h4>
      {description && (
        <p className="mt-1.5 text-xs text-zinc-400 max-w-sm leading-relaxed">{description}</p>
      )}
      {actionLabel && onAction && (
        <Button
          variant="secondary"
          size="sm"
          className="mt-6"
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
