import { forwardRef, useId, type InputHTMLAttributes } from 'react';
import { cn } from './utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      error,
      helperText,
      id,
      label,
      wrapperClassName,
      disabled,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const messageId = `${inputId}-message`;
    const message = error ?? helperText;

    return (
      <div className={cn('flex min-w-0 flex-col gap-2', wrapperClassName)}>
        {label ? (
          <label
            htmlFor={inputId}
            className="text-label text-foreground"
          >
            {label}
          </label>
        ) : null}
        <input
          {...props}
          ref={ref}
          id={inputId}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'h-12 w-full rounded-md border border-border bg-surface px-4 text-base text-foreground placeholder:text-tertiary-foreground transition-colors duration-200 ease-out focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-subtle disabled:text-disabled-foreground',
            error && 'border-destructive',
            className,
          )}
        />
        {message ? (
          <p
            id={messageId}
            className={cn(
              'text-caption',
              error ? 'text-destructive' : 'text-muted-foreground',
            )}
          >
            {message}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = 'Input';
