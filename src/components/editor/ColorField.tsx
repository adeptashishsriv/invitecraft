import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { flatColor } from '@/features/editor/assets';
import { allElements } from '@/features/editor/document';
import { useEditorStore } from '@/store/editorStore';
import type { CardDocument, Fill, Gradient } from '@/types';
import { cn } from '@/utils';

const foil = (...colors: string[]): Gradient => ({ type: 'linear', angle: 18, stops: colors.map((color, i) => ({ offset: i / (colors.length - 1), color })) });
export const FOILS: { name: string; fill: Gradient }[] = [
  { name: 'Gold foil', fill: foil('#B8893B', '#F3DC9B', '#C99A45', '#F6E3AC', '#B8893B') },
  { name: 'Rose gold foil', fill: foil('#B76E79', '#F4D0CB', '#C98389', '#F7DDD8', '#B76E79') },
  { name: 'Silver foil', fill: foil('#8D96A8', '#EEF1F6', '#A9B2C3', '#F7F9FC', '#8D96A8') },
];

export const fillToCss = (fill: Fill) =>
  typeof fill === 'string' ? fill
    : fill.type === 'linear' ? `linear-gradient(${fill.angle + 90}deg, ${fill.stops.map((s) => `${s.color} ${s.offset * 100}%`).join(', ')})`
      : `radial-gradient(circle, ${fill.stops.map((s) => `${s.color} ${s.offset * 100}%`).join(', ')})`;

const toHex = (color: string) => {
  if (/^#[0-9a-f]{6}$/i.test(color)) return color;
  if (/^#[0-9a-f]{3}$/i.test(color)) return `#${[...color.slice(1)].map((c) => c + c).join('')}`;
  return '#888888';
};

function cardColors(doc: CardDocument): string[] {
  const found = new Set<string>();
  const add = (f: Fill) => { if (typeof f === 'string' && /^#[0-9a-f]{6}$/i.test(f)) found.add(f.toUpperCase()); };
  add(doc.background.fill);
  for (const el of allElements(doc)) {
    if (el.type === 'text' || el.type === 'shape') add(el.fill);
    if (el.type === 'border') add(el.color);
    if (el.type === 'decoration') Object.values(el.colors).forEach(add);
  }
  return [...found].slice(0, 7);
}

const BASICS = ['#FFFFFF', '#1F2937', '#A3222F', '#BE185D', '#F5A623', '#2F6B4E', '#12343B'];

export const Swatch = ({ fill, label, active, onClick }: { fill: Fill; label: string; active?: boolean; onClick(): void }) => (
  <button type="button" title={label} aria-label={label} onClick={onClick} className={cn('size-8 rounded-full ring-1 ring-ink/20 transition-transform hover:scale-110', active && 'ring-2 ring-rani ring-offset-2')} style={{ background: fillToCss(fill) }} />
);

export function ColorField({ label, value, onChange, foils = false, compact = false, disabled }: {
  label: string; value: Fill; onChange(fill: Fill): void; foils?: boolean; compact?: boolean; disabled?: boolean;
}) {
  const doc = useEditorStore((s) => s.document);
  const own = useMemo(() => cardColors(doc), [doc]);
  const flat = toHex(flatColor(value));
  const [draft, setDraft] = useState<string | null>(null);
  const commitDraft = () => {
    const hex = draft?.trim().replace(/^#?/, '#') ?? '';
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) onChange(toHex(hex).toUpperCase());
    setDraft(null);
  };
  return (
    <fieldset disabled={disabled} className="disabled:opacity-45">
      <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
      <div className="flex items-center gap-2">
        <span className="relative size-10.5 shrink-0 overflow-hidden rounded-xl ring-1 ring-ink/20" style={{ background: fillToCss(value) }}>
          <input type="color" aria-label={`${label} picker`} value={flat} onChange={(e) => onChange(e.target.value.toUpperCase())} className="absolute inset-0 size-full cursor-pointer opacity-0" />
        </span>
        <Input aria-label={`${label} hex value`} className="font-mono uppercase" value={draft ?? (typeof value === 'string' ? flat : 'Gradient')} onFocus={() => setDraft(flat)} onChange={(e) => setDraft(e.target.value)} onBlur={commitDraft} onKeyDown={(e) => { if (e.key === 'Enter') commitDraft(); }} />
      </div>
      {!compact && (
        <div className="mt-3 flex flex-wrap gap-2">
          {[...new Set([...own, ...BASICS])].slice(0, 12).map((c) => <Swatch key={c} fill={c} label={c} active={value === c} onClick={() => onChange(c)} />)}
          {foils && FOILS.map((f) => <Swatch key={f.name} fill={f.fill} label={f.name} active={JSON.stringify(value) === JSON.stringify(f.fill)} onClick={() => onChange(f.fill)} />)}
        </div>
      )}
    </fieldset>
  );
}
