import { LoaderCircle } from 'lucide-react';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from './utils';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    'border border-primary bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed',
  secondary:
    'border border-primary-subtle bg-primary-subtle text-primary hover:bg-primary-subtle/80 active:bg-primary-subtle',
  outline:
    'border border-border-strong bg-surface text-foreground hover:bg-subtle active:bg-border',
  ghost: 'border border-transparent bg-transparent text-foreground hover:bg-subtle active:bg-border',
  destructive:
    'border border-destructive bg-destructive text-surface hover:bg-destructive/90 active:bg-destructive/80',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-9 gap-2 rounded-md px-4 text-body-s font-semibold',
  md: 'h-11 gap-2 rounded-md px-5 text-label',
  lg: 'h-[52px] gap-2 rounded-md px-7 text-body-m font-semibold',
  icon: 'h-11 w-11 p-0 shrink-0',
};

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/**
 * Style tombol bersama, juga dipakai untuk elemen anchor yang tampil seperti tombol
 * (mis. tautan WhatsApp dengan target="_blank").
 */
export function buttonStyles({ variant = 'primary', size = 'md', className }: ButtonStyleOptions = {}) {
  return cn(
    'inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap font-body transition-colors duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50',
    variants[variant],
    sizeStyles[size],
    className,
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      disabled = false,
      isLoading = false,
      size = 'md',
      type = 'button',
      variant = 'primary',
      ...props
    },
    ref,
  ) => (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={buttonStyles({ variant, size, className })}
    >
      {isLoading ? (
        <LoaderCircle aria-hidden="true" className="w-4 h-4 shrink-0 animate-spin" strokeWidth={1.75} />
      ) : null}
      {children}
    </button>
  ),
);

Button.displayName = 'Button';
