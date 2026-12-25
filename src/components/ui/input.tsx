import type { ComponentProps } from 'react';
import { cn } from '@/utils';

const field =
  'w-full rounded-xl border border-ink/20 bg-white px-3.5 text-base text-ink placeholder:text-ink-soft/60 transition-colors hover:border-ink/40 focus-visible:border-rani focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-rani/30 disabled:opacity-50 md:text-sm';

export const Input = ({ className, ...props }: ComponentProps<'input'>) => (
  <input className={cn(field, 'h-10.5', className)} {...props} />
);
export const Textarea = ({ className, ...props }: ComponentProps<'textarea'>) => (
  <textarea className={cn(field, 'min-h-18 resize-y py-2.5 leading-normal', className)} {...props} />
);
export const Label = ({ className, ...props }: ComponentProps<'label'>) => (
  <label className={cn('mb-1.5 block text-sm font-semibold text-ink', className)} {...props} />
);
