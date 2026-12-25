import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'default' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export function Button({
  children,
  className,
  variant = 'default',
  size = 'md',
  loading = false,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={twMerge(
        clsx(
          'inline-flex items-center justify-center font-display font-bold cursor-pointer disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum',
          variant !== 'ghost' && 'doodle-btn',
          {
            'bg-raspberry text-paper hover:bg-plum': variant === 'default',
            'bg-marigold text-ink': variant === 'secondary',
            'bg-paper text-ink hover:bg-marigold/20': variant === 'outline',
            'bg-paper text-raspberry hover:bg-raspberry/10': variant === 'danger',
            'bg-transparent text-ink hover:bg-marigold/25 rounded-xl': variant === 'ghost',
          },
          {
            'px-3 py-1.5 text-xs': size === 'sm',
            'px-5 py-2.5 text-sm': size === 'md',
            'px-6 py-3.5 text-base': size === 'lg',
          }
        ),
        className
      )}
      {...props}
    >
      {loading ? 'Loading...' : children}
    </button>
  );
}
