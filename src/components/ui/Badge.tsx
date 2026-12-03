import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from './utils';

export type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'destructive'
  | 'info'
  | 'neutral'
  | 'featured'
  | 'discount'
  | 'danger';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variants: Record<BadgeVariant, string> = {
  default: 'bg-neutral-bg text-neutral-fg',
  neutral: 'bg-neutral-bg text-neutral-fg',
  success: 'bg-success-bg text-success-fg',
  warning: 'bg-warning-bg text-warning-fg',
  info: 'bg-info-bg text-info-fg',
  destructive: 'bg-destructive-bg text-destructive-fg',
  danger: 'bg-danger-bg text-danger-fg',
  featured: 'bg-warm text-warm-foreground',
  discount: 'bg-primary-subtle text-primary',
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', ...props }, ref) => (
    <span
      {...props}
      ref={ref}
      className={cn(
        'inline-flex h-6 items-center rounded-pill px-2.5 text-caption font-semibold',
        variants[variant],
        className,
      )}
    />
  ),
);

Badge.displayName = 'Badge';
