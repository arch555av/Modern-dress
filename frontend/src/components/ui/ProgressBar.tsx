import React from 'react';
import { clsx } from 'clsx';

export interface ProgressBarProps {
  progress: number; // 0 - 100
  label?: string;
  statusText?: string;
  showPercentage?: boolean;
  color?: 'gold' | 'rose' | 'white';
  className?: string;
}

const colorClasses = {
  gold: 'bg-[#C9A96E]',
  rose: 'bg-[#b76e79]',
  white: 'bg-zinc-100',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  label,
  statusText,
  showPercentage = true,
  color = 'gold',
  className,
}) => {
  const clamped = Math.min(100, Math.max(0, progress));

  return (
    <div className={clsx('w-full space-y-1.5', className)}>
      {(label || statusText || showPercentage) && (
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            {label && <span className="font-medium text-zinc-300">{label}</span>}
            {statusText && <span className="text-zinc-500">• {statusText}</span>}
          </div>
          {showPercentage && (
            <span className="font-mono text-zinc-400">{Math.round(clamped)}%</span>
          )}
        </div>
      )}
      <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
        <div
          className={clsx(
            'h-full transition-all duration-300 ease-out rounded-full',
            colorClasses[color]
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};
