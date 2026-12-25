import { Tooltip as Primitive } from 'radix-ui';
import type { ReactNode } from 'react';

export const TooltipProvider = Primitive.Provider;

export const Tooltip = ({ label, children, side = 'bottom' }: { label: string; children: ReactNode; side?: 'top' | 'bottom' | 'left' | 'right' }) => (
  <Primitive.Root>
    <Primitive.Trigger asChild>{children}</Primitive.Trigger>
    <Primitive.Portal>
      <Primitive.Content side={side} sideOffset={6} className="z-[80] animate-fade rounded-lg bg-ink px-2.5 py-1.5 text-xs font-semibold text-white">
        {label}
      </Primitive.Content>
    </Primitive.Portal>
  </Primitive.Root>
);
