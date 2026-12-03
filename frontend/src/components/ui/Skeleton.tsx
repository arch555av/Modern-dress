import React from 'react';
import { clsx } from 'clsx';

export type SkeletonVariant = 'text' | 'image' | 'circular' | 'card' | 'button';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;
  width?: string | number;
  height?: string | number;
}

const variantStyles: Record<SkeletonVariant, string> = {
  text: 'h-4 w-full rounded-sm',
  image: 'w-full h-64 rounded-sm aspect-3/4',
  circular: 'rounded-full w-10 h-10',
  card: 'w-full h-80 rounded-sm',
  button: 'h-10 w-28 rounded-sm',
};

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'text',
  width,
  height,
  className,
  style,
  ...props
}) => {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        'animate-pulse bg-zinc-800/60 relative overflow-hidden',
        'after:absolute after:inset-0 after:-translate-x-full after:animate-[shimmer_1.8s_infinite] after:bg-gradient-to-r after:from-transparent after:via-white/5 after:to-transparent',
        variantStyles[variant],
        className
      )}
      style={{
        width,
        height,
        ...style,
      }}
      {...props}
    />
  );
};
