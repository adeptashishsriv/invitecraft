import { DropdownMenu as Primitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/utils';

export const DropdownMenu = Primitive.Root;
export const DropdownMenuTrigger = Primitive.Trigger;
export const DropdownMenuContent = ({ className, ...props }: ComponentProps<typeof Primitive.Content>) => (
  <Primitive.Portal>
    <Primitive.Content sideOffset={6} align="end" className={cn('z-[70] min-w-48 animate-fade rounded-2xl border bg-white p-1.5 shadow-lift', className)} {...props} />
  </Primitive.Portal>
);
export const DropdownMenuItem = ({ className, ...props }: ComponentProps<typeof Primitive.Item>) => (
  <Primitive.Item
    className={cn('flex min-h-10 cursor-pointer items-center gap-3 rounded-xl px-3 text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-45 data-highlighted:bg-mist [&_svg]:size-4.5 [&_svg]:text-ink-soft', className)}
    {...props}
  />
);
export const DropdownMenuSeparator = () => <Primitive.Separator className="my-1.5 h-px bg-line" />;
