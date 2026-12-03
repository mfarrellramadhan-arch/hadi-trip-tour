import { forwardRef, useId, type TextareaHTMLAttributes } from 'react';
import { cn } from './utils';

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  wrapperClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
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
    const textareaId = id ?? generatedId;
    const messageId = `${textareaId}-message`;
    const message = error ?? helperText;

    return (
      <div className={cn('flex min-w-0 flex-col gap-2', wrapperClassName)}>
        {label ? (
          <label
            htmlFor={textareaId}
            className="text-label text-foreground"
          >
            {label}
          </label>
        ) : null}
        <textarea
          {...props}
          ref={ref}
          id={textareaId}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'min-h-[120px] w-full resize-y rounded-md border border-border bg-surface px-4 py-3 text-base text-foreground placeholder:text-tertiary-foreground transition-colors duration-200 ease-out focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-subtle disabled:text-disabled-foreground',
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

Textarea.displayName = 'Textarea';
