import { Search, Trash2, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { TierBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { addDraggable, addPhoto, applyTemplate, decorationDrag, DRAG_TYPE, importImages, type TextPreset } from '@/features/editor/actions';
import { decorationList, fonts, loadFont, loadImage, patterns } from '@/features/editor/assets';
import { BORDERS, borderLayers, isOpenShape, maskPath, SHAPES, shapePath } from '@/features/editor/paths';
import { createBorder } from '@/features/editor/document';
import { ACCEPT_IMAGES } from '@/features/editor/uploads';
import { deleteUpload, listUploads } from '@/services/storageService';
import { categories, queryTemplates, templatePreview } from '@/services/templateService';
import { useEditorStore } from '@/store/editorStore';
import type { Gradient, PhotoMask, UploadedImage } from '@/types';
import { assetUrl, cn } from '@/utils';
import { ColorField, Swatch } from './ColorField';
import { SliderField } from './Field';
import { PanelTile } from './PanelTile';

const Heading = ({ children }: { children: string }) => <h3 className="mb-3 font-semibold">{children}</h3>;

/* Templates */
export function TemplatesPanel() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState<string | null>(null);
  const current = useEditorStore((s) => s.templateId);
  const choose = async (id: string) => {
    setLoading(id);
    try {
      await applyTemplate(id);
      toast.success('Design changed. Your event details came along.', { action: { label: 'Undo', onClick: () => useEditorStore.getState().undo() } });
    } catch {
      toast.error('That template could not be loaded. Check your connection and try again.');
    } finally {
      setLoading(null);
    }
  };
  const results = queryTemplates({ search, category });
  return (
    <div className="grid gap-3 p-5">
      <div className="relative"><Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft" aria-hidden /><Input type="search" aria-label="Search templates" placeholder="Search templates" className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
      <Select aria-label="Category" value={category} onValueChange={setCategory} options={[{ value: 'all', label: 'All categories' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} />
      <div className="mt-2 grid grid-cols-2 gap-3">
        {results.map((t) => (
          <button key={t.id} type="button" aria-label={`Use ${t.name}`} aria-pressed={t.id === current} disabled={loading !== null} onClick={() => void choose(t.id)} className={cn('relative grid aspect-[5/7] place-items-center overflow-hidden rounded-xl bg-mist ring-ink/20 transition-shadow hover:ring-2', t.id === current && 'ring-2 ring-rani', loading === t.id && 'animate-pulse')}>
            <img src={templatePreview(t.id, 'small')} alt="" loading="lazy" className="max-h-full" />
            {t.type === 'premium' && <TierBadge tier="premium" className="absolute top-1.5 left-1.5 h-5.5 px-2 text-[0.7rem]" />}
          </button>
        ))}
      </div>
      {results.length === 0 && <p className="py-8 text-center text-sm text-ink-soft">No designs match. Try another word.</p>}
    </div>
  );
}

/* Text */
const TEXT_PRESETS: { id: TextPreset; label: string; className: string; family: string }[] = [
  { id: 'heading', label: 'Add a heading', className: 'text-2xl font-bold', family: 'Playfair Display' },
  { id: 'names', label: 'Add script names', className: 'text-3xl', family: 'Great Vibes' },
  { id: 'body', label: 'Add a line of text', className: 'text-base', family: 'Jost' },
  { id: 'caps', label: 'Add small capitals', className: 'text-sm tracking-[0.18em] uppercase', family: 'Jost' },
];
export function TextPanel() {
  useEffect(() => { TEXT_PRESETS.forEach((p) => void loadFont(p.family, p.id === 'heading').catch(() => undefined)); }, []);
  return (
    <div className="grid gap-3 p-5">
      {TEXT_PRESETS.map((p) => (
        <button key={p.id} type="button" draggable onDragStart={(e) => e.dataTransfer.setData(DRAG_TYPE, JSON.stringify({ kind: 'text', preset: p.id }))} onClick={() => addDraggable({ kind: 'text', preset: p.id })} className="min-h-16 rounded-2xl bg-mist px-4 text-left ring-ink/15 transition-shadow hover:ring-2">
          <span className={p.className} style={{ fontFamily: `"${p.family}"` }}>{p.label}</span>
        </button>
      ))}
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">Double-click any text on the card to edit it in place. {fonts.filter((f) => f.devanagari).length} fonts also support Hindi and Marathi.</p>
    </div>
  );
}

/* Images and uploads */
export function UploadButton({ label = 'Upload a picture', onDone }: { label?: string; onDone?(images: UploadedImage[]): void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <input
        ref={input} type="file" accept={ACCEPT_IMAGES} multiple hidden data-testid="image-input"
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = '';
          setBusy(true);
          void importImages(files).then((images) => { setBusy(false); onDone?.(images); });
        }}
      />
      <Button className="w-full" disabled={busy} onClick={() => input.current?.click()}><Upload /> {busy ? 'Adding your picture' : label}</Button>
    </>
  );
}

function useUploads() {
  const [uploads, setUploads] = useState<UploadedImage[]>([]);
  useEffect(() => {
    const refresh = () => void listUploads().then(setUploads, () => undefined);
    refresh();
    window.addEventListener('invitecraft:uploads', refresh);
    return () => window.removeEventListener('invitecraft:uploads', refresh);
  }, []);
  return [uploads, setUploads] as const;
}

const FRAMES: { mask: PhotoMask; label: string }[] = [
  { mask: 'none', label: 'Square photo frame' }, { mask: 'rounded', label: 'Rounded photo frame' }, { mask: 'circle', label: 'Round photo frame' },
  { mask: 'arch', label: 'Arched photo frame' }, { mask: 'heart', label: 'Heart photo frame' },
];
const addAll = (images: UploadedImage[]) => images.forEach((i) => addPhoto(i));
const placeUpload = (u: UploadedImage) => void loadImage(u.src).then(() => addPhoto(u));

export function ImagesPanel() {
  const [uploads] = useUploads();
  return (
    <div className="grid gap-6 p-5">
      <UploadButton onDone={addAll} />
      <div>
        <Heading>Photo frames</Heading>
        <div className="grid grid-cols-3 gap-3">
          {FRAMES.map((f) => <PanelTile key={f.mask} item={{ kind: 'frame', mask: f.mask }} label={f.label}><svg viewBox="-3 -3 66 66" className="size-full"><path d={maskPath(f.mask, 60, 60)} fill="#BFD6D3" stroke="#48626A" strokeWidth="2" /></svg></PanelTile>)}
        </div>
      </div>
      {uploads.length > 0 && (
        <div>
          <Heading>Your recent pictures</Heading>
          <div className="grid grid-cols-3 gap-3">
            {uploads.slice(0, 9).map((u) => <button key={u.id} type="button" aria-label={`Add ${u.name}`} onClick={() => placeUpload(u)} className="aspect-square overflow-hidden rounded-xl bg-mist ring-ink/20 hover:ring-2"><img src={u.src} alt="" className="size-full object-cover" /></button>)}
          </div>
        </div>
      )}
    </div>
  );
}

export function UploadsPanel() {
  const [uploads, setUploads] = useUploads();
  const remove = async (id: string) => {
    await deleteUpload(id);
    setUploads((all) => all.filter((u) => u.id !== id));
  };
  return (
    <div className="grid gap-5 p-5">
      <UploadButton label="Upload pictures" />
      <p className="text-sm text-ink-soft">Pictures are kept in this browser only. Removing one here does not remove it from your cards.</p>
      <ul className="grid grid-cols-2 gap-3">
        {uploads.map((u) => (
          <li key={u.id} className="overflow-hidden rounded-2xl bg-mist">
            <button type="button" draggable aria-label={`Add ${u.name}`} onDragStart={(e) => { e.dataTransfer.setData(DRAG_TYPE, JSON.stringify({ kind: 'upload', src: u.src, width: u.width, height: u.height })); }} onClick={() => placeUpload(u)} className="block aspect-square w-full"><img src={u.src} alt="" className="size-full object-cover" /></button>
            <div className="flex items-center justify-between gap-1 pl-3"><span className="truncate text-xs text-ink-soft">{u.name}</span><Button variant="ghost" size="icon" aria-label={`Remove ${u.name}`} onClick={() => void remove(u.id)}><Trash2 className="size-4" /></Button></div>
          </li>
        ))}
      </ul>
      {uploads.length === 0 && <p className="rounded-2xl bg-mist px-5 py-8 text-center text-sm text-ink-soft">Nothing here yet. Upload a picture, or drop one straight onto the card.</p>}
    </div>
  );
}

/* Background */
const g = (type: Gradient['type'], angle: number, ...colors: string[]): Gradient => ({ type, angle, stops: colors.map((color, i) => ({ offset: i / (colors.length - 1), color })) });
const GRADIENTS: Gradient[] = [
  g('linear', 90, '#FFF1F3', '#FFD6E0'), g('linear', 90, '#BFE3F0', '#FFF4E4'), g('linear', 80, '#141B4D', '#5B3A9E'), g('linear', 80, '#5E0F4F', '#F0563F'),
  g('radial', 0, '#FFF6CF', '#FFD84D'), g('radial', 0, '#0F5B4B', '#073B32'), g('radial', 0, '#6B1E5E', '#2A0B38'), g('linear', 90, '#FFFDF6', '#E6EED3'),
  g('linear', 45, '#F8D9C4', '#C9D8C5'), g('linear', 90, '#1A2238', '#5C4B6E'),
];
export function BackgroundPanel() {
  const bg = useEditorStore((s) => s.document.background);
  const set = useEditorStore((s) => s.setBackground);
  const gradient = typeof bg.fill === 'string' ? null : bg.fill;
  return (
    <div className="grid gap-7 p-5">
      <ColorField label="Color" value={bg.fill} onChange={(fill) => set({ fill }, 'background')} />
      <div>
        <Heading>Gradients</Heading>
        <div className="flex flex-wrap gap-2.5">{GRADIENTS.map((fill, i) => <Swatch key={i} fill={fill} label={`Gradient ${i + 1}`} active={JSON.stringify(fill) === JSON.stringify(bg.fill)} onClick={() => set({ fill })} />)}</div>
        {gradient && (
          <div className="mt-4 grid gap-4">
            <div className="grid grid-cols-2 gap-3">
              {[0, gradient.stops.length - 1].map((index, i) => <ColorField key={index} compact label={i ? 'End' : 'Start'} value={gradient.stops[index].color} onChange={(c) => set({ fill: { ...gradient, stops: gradient.stops.map((s, j) => (j === index ? { ...s, color: c as string } : s)) } }, `stop${index}`)} />)}
            </div>
            {gradient.type === 'linear' && <SliderField label="Angle" value={gradient.angle} display={`${gradient.angle}°`} min={0} max={360} step={5} onChange={(angle) => set({ fill: { ...gradient, angle } }, 'angle')} />}
          </div>
        )}
      </div>
      <div>
        <Heading>Patterns</Heading>
        <div className="grid grid-cols-4 gap-2.5">
          <button type="button" aria-pressed={!bg.pattern} onClick={() => set({ pattern: undefined })} className={cn('grid aspect-square place-items-center rounded-xl bg-mist text-xs font-semibold ring-ink/20 hover:ring-2', !bg.pattern && 'ring-2 ring-rani')}>None</button>
          {patterns.map((p) => (
            <button key={p.id} type="button" aria-label={p.name} title={p.name} aria-pressed={bg.pattern?.id === p.id} onClick={() => set({ pattern: { color: '#D9A9B8', scale: 1, opacity: 0.5, ...bg.pattern, id: p.id } })} className={cn('overflow-hidden rounded-xl bg-mist ring-ink/20 hover:ring-2', bg.pattern?.id === p.id && 'ring-2 ring-rani')}>
              <svg viewBox={`0 0 ${p.width} ${p.height}`} preserveAspectRatio="xMidYMid slice" className="aspect-square w-full">{p.layers.map((l, i) => <path key={i} d={l.d} fill={l.fill ? '#48626A' : 'none'} stroke={l.stroke ? '#48626A' : 'none'} strokeWidth={l.strokeWidth} opacity={l.opacity ?? 0.8} />)}</svg>
            </button>
          ))}
        </div>
        {bg.pattern && (
          <div className="mt-5 grid gap-4">
            <ColorField compact label="Pattern color" value={bg.pattern.color} onChange={(c) => set({ pattern: { ...bg.pattern!, color: c as string } }, 'pattern-color')} />
            <SliderField label="Size" value={bg.pattern.scale} display={`${Math.round(bg.pattern.scale * 100)}%`} min={0.4} max={2.5} step={0.1} onChange={(scale) => set({ pattern: { ...bg.pattern!, scale } }, 'pattern-scale')} />
            <SliderField label="Strength" value={bg.pattern.opacity} display={`${Math.round(bg.pattern.opacity * 100)}%`} min={0.05} max={1} step={0.05} onChange={(opacity) => set({ pattern: { ...bg.pattern!, opacity } }, 'pattern-opacity')} />
          </div>
        )}
      </div>
      <div>
        <Heading>Background picture</Heading>
        <UploadButton label={bg.image ? 'Replace picture' : 'Upload a picture'} onDone={(images) => { if (images[0]) set({ image: images[0].src, imageOpacity: 1 }); }} />
        {bg.image && (
          <div className="mt-4 grid gap-3">
            <SliderField label="Picture opacity" value={bg.imageOpacity ?? 1} display={`${Math.round((bg.imageOpacity ?? 1) * 100)}%`} min={0.05} max={1} step={0.05} onChange={(imageOpacity) => set({ imageOpacity }, 'image-opacity')} />
            <Button variant="secondary" onClick={() => set({ image: undefined })}><Trash2 /> Remove picture</Button>
          </div>
        )}
      </div>
    </div>
  );
}

/* Shapes and borders */
export const ShapesPanel = () => (
  <div className="grid gap-7 p-5">
    <div>
      <Heading>Shapes</Heading>
      <div className="grid grid-cols-3 gap-3">
        {SHAPES.map((s) => {
          const w = Math.min(60, 60 * s.aspect);
          const h = Math.max(8, w / s.aspect);
          return <PanelTile key={s.id} item={{ kind: 'shape', shape: s.id }} label={s.name}><svg viewBox={`${(w - 66) / 2} ${(h - 66) / 2} 66 66`} className="size-full"><path d={shapePath(s.id, w, h)} fill={isOpenShape(s.id) ? 'none' : '#48626A'} stroke="#48626A" strokeWidth={isOpenShape(s.id) ? 3 : 0} /></svg></PanelTile>;
        })}
      </div>
    </div>
    <div>
      <Heading>Borders</Heading>
      <div className="grid grid-cols-3 gap-3">
        {BORDERS.map((b) => <PanelTile key={b.id} item={{ kind: 'border', style: b.id }} label={b.name} className="aspect-[5/6.5]"><svg viewBox="-12 -12 324 424" className="size-full">{borderLayers(createBorder({ style: b.id, width: 300, height: 400, color: '#48626A', thickness: 4 })).map((l, i) => <path key={i} d={l.d} fill={typeof l.fill === 'string' ? l.fill : 'none'} stroke={l.stroke} strokeWidth={(l.strokeWidth ?? 0) * 1.3} />)}</svg></PanelTile>)}
      </div>
    </div>
  </div>
);

/* Decorations */
const DECORATION_GROUPS = ['All', ...new Set(decorationList.map((d) => d.group))];
export function DecorationsPanel() {
  const [group, setGroup] = useState('All');
  const [search, setSearch] = useState('');
  const shown = decorationList.filter((d) => (group === 'All' || d.group === group) && `${d.name} ${d.group}`.toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <div className="grid gap-3 p-5">
      <div className="relative"><Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft" aria-hidden /><Input type="search" aria-label="Search decorations" placeholder="Search decorations" className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
      <Select aria-label="Decoration group" value={group} onValueChange={setGroup} options={DECORATION_GROUPS.map((x) => ({ value: x, label: x === 'All' ? 'All decorations' : x }))} />
      <div className="mt-2 grid grid-cols-3 gap-3">
        {shown.map((d) => (
          <PanelTile key={d.id} item={decorationDrag(d)} label={d.name} className={['daisy', 'cloud', 'stars', 'jasmine', 'anemone', 'disco-ball', 'champagne'].includes(d.id) ? 'bg-[#9db5b3]' : undefined}>
            <img src={assetUrl(`images/decorations/${d.id}.webp`)} alt="" loading="lazy" draggable={false} className="absolute inset-2.5 size-[calc(100%-1.25rem)] object-contain" />
            {d.tier === 'premium' && <span title="Premium, open during the preview" className="absolute top-1.5 right-1.5 rounded-full bg-ink px-1.5 py-0.5 text-[0.65rem] font-semibold text-white">Demo</span>}
          </PanelTile>
        ))}
      </div>
      {shown.length === 0 && <p className="py-8 text-center text-sm text-ink-soft">No decorations match. Try “flower” or “party”.</p>}
    </div>
  );
}
