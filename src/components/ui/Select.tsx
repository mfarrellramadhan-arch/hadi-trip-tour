import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { useId } from 'react';
import { cn } from './utils';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  label?: string;
  placeholder?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  wrapperClassName?: string;
  contentClassName?: string;
  'aria-label'?: string;
  autoComplete?: string;
  form?: string;
}

export function Select({
  id,
  name,
  value,
  defaultValue,
  onValueChange,
  options,
  label,
  placeholder = 'Pilih opsi',
  error,
  helperText,
  required,
  disabled,
  className,
  wrapperClassName,
  contentClassName,
  'aria-label': ariaLabel,
  autoComplete,
  form,
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const messageId = `${selectId}-message`;
  const message = error ?? helperText;

  return (
    <div className={cn('flex min-w-0 flex-col gap-2', wrapperClassName)}>
      {label ? (
        <label htmlFor={selectId} className="text-label text-foreground">
          {label}
        </label>
      ) : null}
      <SelectPrimitive.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        name={name}
        required={required}
        disabled={disabled}
        autoComplete={autoComplete}
        form={form}
      >
        <SelectPrimitive.Trigger
          id={selectId}
          aria-label={ariaLabel}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'flex h-12 w-full items-center justify-between gap-3 rounded-md border border-border bg-surface px-4 text-left text-base text-foreground transition-colors duration-200 ease-out focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/15 data-[placeholder]:text-tertiary-foreground disabled:cursor-not-allowed disabled:bg-subtle disabled:text-disabled-foreground',
            error && 'border-destructive',
            className,
          )}
        >
          <SelectPrimitive.Value placeholder={placeholder} />
          <SelectPrimitive.Icon asChild>
            <ChevronDown aria-hidden="true" className="w-4 h-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={4}
            className={cn(
              'z-50 max-h-60 min-w-[var(--radix-select-trigger-width)] overflow-y-auto rounded-md border border-border bg-surface p-1 text-foreground shadow-[var(--shadow-overlay)]',
              contentClassName,
            )}
          >
            <SelectPrimitive.Viewport>
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className="relative flex min-h-11 cursor-default select-none items-center rounded-sm py-2 pl-3 pr-9 text-body-m outline-none data-[highlighted]:bg-subtle data-[disabled]:pointer-events-none data-[disabled]:text-disabled-foreground"
                >
                  <SelectPrimitive.ItemText>
                    {option.label}
                  </SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="absolute right-3 inline-flex items-center">
                    <Check aria-hidden="true" className="w-4 h-4 shrink-0 text-primary" strokeWidth={1.75} />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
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
}
