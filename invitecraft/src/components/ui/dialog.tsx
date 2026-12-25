import { X } from 'lucide-react';
import { Dialog as Primitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/utils';

export const Dialog = Primitive.Root;
export const DialogTrigger = Primitive.Trigger;
export const DialogClose = Primitive.Close;
export const DialogTitle = ({ className, ...props }: ComponentProps<typeof Primitive.Title>) => (
  <Primitive.Title className={cn('display text-2xl', className)} {...props} />
);
export const DialogDescription = ({ className, ...props }: ComponentProps<typeof Primitive.Description>) => (
  <Primitive.Description className={cn('text-sm text-ink-soft', className)} {...props} />
);

export function DialogContent({ className, children, ...props }: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-50 animate-fade bg-ink/45 backdrop-blur-[2px]" />
      <div className="pointer-events-none fixed inset-0 z-50 grid place-items-end sm:place-items-center sm:p-6">
        <Primitive.Content
          className={cn(
            'pointer-events-auto relative max-h-[94dvh] w-full animate-rise overflow-y-auto rounded-t-3xl bg-white p-6 shadow-lift sm:max-w-lg sm:rounded-3xl sm:p-7',
            className,
          )}
          {...props}
        >
          {children}
          <Primitive.Close className="absolute top-4 right-4 grid size-10 place-items-center rounded-full text-ink-soft hover:bg-mist hover:text-ink" aria-label="Close">
            <X className="size-5" />
          </Primitive.Close>
        </Primitive.Content>
      </div>
    </Primitive.Portal>
  );
}

/** A panel that slides in from an edge, used for the mobile menu. */
export function SheetContent({ className, children, ...props }: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-50 animate-fade bg-ink/45" />
      <Primitive.Content className={cn('fixed inset-y-0 right-0 z-50 w-80 max-w-[86vw] animate-fade overflow-y-auto bg-white p-6 shadow-lift', className)} {...props}>
        {children}
        <Primitive.Close className="absolute top-4 right-4 grid size-11 place-items-center rounded-full hover:bg-mist" aria-label="Close menu">
          <X className="size-5" />
        </Primitive.Close>
      </Primitive.Content>
    </Primitive.Portal>
  );
}
