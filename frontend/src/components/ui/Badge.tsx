import React from 'react';
import { clsx } from 'clsx';

export type BadgeVariant = 'default' | 'accent' | 'muted' | 'outline' | 'rose' | 'success';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-zinc-800 text-zinc-200 border-zinc-700/60',
  accent: 'bg-[#C9A96E]/15 text-[#dfc491] border-[#C9A96E]/30',
  muted: 'bg-zinc-900/80 text-zinc-400 border-zinc-800',
  outline: 'bg-transparent text-zinc-300 border-zinc-700',
  rose: 'bg-rose-950/40 text-rose-300 border-rose-800/40',
  success: 'bg-emerald-950/40 text-emerald-300 border-emerald-800/40',
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'text-[10px] px-2 py-0.5 tracking-wider uppercase font-medium',
  md: 'text-xs px-2.5 py-1 tracking-wide font-normal',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'sm',
  className,
  ...props
}) => {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 border rounded-full select-none',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
