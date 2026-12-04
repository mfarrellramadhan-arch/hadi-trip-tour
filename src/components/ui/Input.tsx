import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from './utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  wrapperClassName?: string;
  leadingIcon?: ReactNode;
  trailingElement?: ReactNode;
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
      leadingIcon,
      trailingElement,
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
        <div className="relative w-full min-w-0">
          <input
            {...props}
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={message ? messageId : undefined}
            className={cn(
              'h-12 w-full rounded-md border border-border bg-surface px-4 text-base text-foreground placeholder:text-tertiary-foreground transition-colors duration-200 ease-out focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-subtle disabled:text-disabled-foreground',
              leadingIcon ? 'pl-10 pr-4' : undefined,
              trailingElement ? 'pr-12' : undefined,
              error && 'border-destructive',
              className,
            )}
          />
          {leadingIcon ? (
            <span className="pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 text-muted-foreground">
              {leadingIcon}
            </span>
          ) : null}
          {trailingElement}
        </div>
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
