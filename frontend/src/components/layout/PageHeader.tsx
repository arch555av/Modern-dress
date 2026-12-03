import React from 'react';
import { clsx } from 'clsx';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  category?: string;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  category,
  actions,
  className,
}) => {
  return (
    <div
      className={clsx(
        'flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-zinc-800/80 mb-8',
        className
      )}
    >
      <div className="space-y-1">
        {category && (
          <span className="text-[11px] uppercase tracking-widest text-[#C9A96E] font-medium font-sans">
            {category}
          </span>
        )}
        <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-zinc-100">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-3 shrink-0">{actions}</div>}
    </div>
  );
};
