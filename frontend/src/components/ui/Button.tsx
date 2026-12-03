import React, { forwardRef } from 'react';
import { clsx } from 'clsx';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-zinc-100 text-zinc-950 hover:bg-white active:bg-zinc-200 border border-transparent shadow-sm',
  secondary:
    'bg-transparent text-zinc-200 border border-zinc-700 hover:border-zinc-500 hover:bg-zinc-900/60 active:bg-zinc-800',
  accent:
    'bg-[#C9A96E] text-zinc-950 font-medium hover:bg-[#b99355] active:bg-[#a37f44] border border-[#dfc491]/40 shadow-sm',
  ghost:
    'bg-transparent text-zinc-300 hover:text-white hover:bg-zinc-900/60 active:bg-zinc-800/80 border border-transparent',
  danger:
    'bg-rose-900/40 text-rose-200 border border-rose-800/60 hover:bg-rose-800/50 active:bg-rose-800/80',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'text-xs px-3 py-1.5 gap-1.5 tracking-wider uppercase font-medium rounded-sm',
  md: 'text-sm px-4 py-2.5 gap-2 tracking-wide rounded-sm',
  lg: 'text-sm px-6 py-3.5 gap-2.5 tracking-wider uppercase font-medium rounded-sm',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={clsx(
          'inline-flex items-center justify-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A96E] select-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Spinner
            size={size === 'sm' ? 'xs' : 'sm'}
            variant={variant === 'accent' || variant === 'primary' ? 'white' : 'gold'}
          />
        ) : (
          leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
