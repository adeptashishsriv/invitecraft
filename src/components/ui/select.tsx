import { Check, ChevronDown } from 'lucide-react';
import { Select as Primitive } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/utils';

export interface SelectOption { value: string; label: ReactNode }

/** shadcn-style select with an options prop. */
export function Select({
  value, onValueChange, options, className, contentClassName, ...props
}: {
  value: string;
  onValueChange(value: string): void;
  options: SelectOption[];
  contentClassName?: string;
} & Omit<ComponentProps<typeof Primitive.Trigger>, 'value'>) {
  return (
    <Primitive.Root value={value} onValueChange={onValueChange}>
      <Primitive.Trigger
        className={cn(
          'flex h-10.5 w-full items-center justify-between gap-2 rounded-xl border border-ink/20 bg-white px-3.5 text-left text-sm text-ink transition-colors hover:border-ink/40 data-placeholder:text-ink-soft [&>span]:truncate',
          className,
        )}
        {...props}
      >
        <Primitive.Value />
        <Primitive.Icon><ChevronDown className="size-4 text-ink-soft" /></Primitive.Icon>
      </Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content
          position="popper"
          sideOffset={6}
          className={cn('z-[70] max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) animate-fade overflow-hidden rounded-xl border bg-white shadow-lift', contentClassName)}
        >
          <Primitive.Viewport className="max-h-80 p-1.5">
            {options.map((o) => (
              <Primitive.Item
                key={o.value}
                value={o.value}
                className="relative flex min-h-9 items-center rounded-lg py-1.5 pr-9 pl-3 text-sm text-ink outline-none select-none data-highlighted:bg-mist"
              >
                <Primitive.ItemText>{o.label}</Primitive.ItemText>
                <Primitive.ItemIndicator className="absolute right-3"><Check className="size-4 text-rani" /></Primitive.ItemIndicator>
              </Primitive.Item>
            ))}
          </Primitive.Viewport>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
