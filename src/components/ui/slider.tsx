import { Slider as Primitive } from 'radix-ui';
import { cn } from '@/utils';

export function Slider({
  value, onChange, min = 0, max = 100, step = 1, label, disabled, className,
}: {
  value: number; onChange(value: number): void; min?: number; max?: number; step?: number;
  label: string; disabled?: boolean; className?: string;
}) {
  return (
    <Primitive.Root
      className={cn('relative flex h-8 w-full touch-none items-center select-none data-disabled:opacity-45', className)}
      value={[value]} onValueChange={([v]) => onChange(v)} min={min} max={max} step={step} disabled={disabled}
    >
      <Primitive.Track className="relative h-1.5 grow rounded-full bg-line">
        <Primitive.Range className="absolute h-full rounded-full bg-ink" />
      </Primitive.Track>
      <Primitive.Thumb aria-label={label} className="block size-5 rounded-full border-2 border-ink bg-white shadow-soft hover:bg-mist" />
    </Primitive.Root>
  );
}
