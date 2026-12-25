import { useState, type ReactNode } from 'react';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/utils';

export const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-b px-5 py-5 last:border-b-0"><h3 className="mb-3.5 font-semibold">{title}</h3><div className="grid grid-cols-1 gap-4">{children}</div></section>
);

/** A number box that applies on Enter or when you leave it. */
export function NumberField({ label, value, onChange, min, max, suffix, disabled }: {
  label: string; value: number; onChange(value: number): void; min?: number; max?: number; suffix?: string; disabled?: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    const n = Number(draft);
    if (draft !== null && draft.trim() !== '' && Number.isFinite(n)) onChange(Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n)));
    setDraft(null);
  };
  return (
    <label className="block">
      <span className="mb-1 block text-sm text-ink-soft">{label}</span>
      <span className="relative block">
        <Input inputMode="decimal" disabled={disabled} className={cn(suffix && 'pr-9')} value={draft ?? String(Math.round(value * 100) / 100)} onFocus={(e) => { setDraft(String(Math.round(value * 100) / 100)); e.target.select(); }} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') { commit(); e.currentTarget.blur(); } }} />
        {suffix && <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-ink-soft">{suffix}</span>}
      </span>
    </label>
  );
}

export const SliderField = ({ label, value, display, ...rest }: { label: string; value: number; display: string; onChange(v: number): void; min?: number; max?: number; step?: number }) => (
  <div>
    <div className="flex justify-between text-sm"><span className="font-semibold">{label}</span><span className="text-ink-soft tabular-nums">{display}</span></div>
    <Slider label={label} value={value} {...rest} />
  </div>
);

export const IconToggle = ({ label, active, onClick, children, disabled, hint }: { label: string; active?: boolean; onClick(): void; children: ReactNode; disabled?: boolean; hint?: string }) => (
  <Tooltip label={hint ?? label}>
    <button
      type="button" aria-label={label} aria-pressed={active} aria-disabled={disabled} onClick={disabled ? undefined : onClick}
      className={cn('grid h-10.5 min-w-0 flex-1 place-items-center rounded-xl transition-colors [&_svg]:size-4.5', active ? 'bg-ink text-white' : 'bg-mist text-ink hover:bg-line', disabled && 'opacity-40 hover:bg-mist')}
    >
      {children}
    </button>
  </Tooltip>
);
