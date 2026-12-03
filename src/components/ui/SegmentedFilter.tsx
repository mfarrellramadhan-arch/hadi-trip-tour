import { cn } from './utils';

export interface SegmentedFilterOption {
  value: string;
  label: string;
}

export interface SegmentedFilterProps {
  label: string;
  options: SegmentedFilterOption[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
}

export function SegmentedFilter({ label, options, value, onValueChange, className }: SegmentedFilterProps) {
  return (
    <div role="group" aria-label={label} className={cn('flex w-max gap-2 pb-2', className)}>
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <button
            type="button"
            key={option.value || 'all'}
            aria-pressed={selected}
            onClick={() => onValueChange(option.value)}
            className={cn(
              'min-h-11 shrink-0 rounded-pill border px-4 text-label font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              selected
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-surface text-muted-foreground hover:bg-subtle hover:text-foreground',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
