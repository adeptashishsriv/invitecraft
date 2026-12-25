import {
  AlignCenter, AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal, AlignEndVertical, AlignLeft, AlignRight,
  AlignStartHorizontal, AlignStartVertical, Bold, BringToFront, CaseUpper, Copy, Crop, FlipHorizontal2, FlipVertical2,
  Italic, Lock, LockOpen, MoveDown, MoveUp, SendToBack, Trash2, Underline,
} from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { alignToCard, addPhoto } from '@/features/editor/actions';
import { decorationList, fonts, loadFont, supportsStyle } from '@/features/editor/assets';
import { resizeDocument } from '@/features/editor/document';
import { BORDERS, isOpenShape } from '@/features/editor/paths';
import { CARD_SIZES, describeSize, fromPixels, matchSize, sizeFor, toPixels } from '@/features/exports/sizes';
import { resolveText, solePlaceholder } from '@/features/templates/placeholders';
import { SHORTCUTS } from '@/hooks/useEditorShortcuts';
import { useEditorStore } from '@/store/editorStore';
import type { DesignElement, ImageElement, PhotoMask, TextElement } from '@/types';
import { ColorField } from './ColorField';
import { Group, IconToggle, NumberField, SliderField } from './Field';
import { UploadButton } from './panels';

export function PropertiesPanel({ onCrop }: { onCrop(id: string): void }) {
  const selection = useEditorStore((s) => s.selection);
  const doc = useEditorStore((s) => s.document);
  const chosen = doc.elements.filter((el) => selection.includes(el.id));
  if (chosen.length === 0) return <CardProperties />;
  const locked = chosen.every((el) => el.locked);
  const only = chosen.length === 1 ? chosen[0] : null;
  return (
    <div>
      <ElementActions locked={locked} />
      {locked ? <p className="px-5 py-6 text-sm leading-relaxed text-ink-soft">This is locked so that you cannot move it by accident. Unlock it to make changes.</p> : (
        <>
          {only?.type === 'text' && <TextProperties el={only} />}
          {only?.type === 'image' && <ImageProperties el={only} onCrop={onCrop} />}
          {only?.type === 'decoration' && <DecorationProperties el={only} />}
          {only?.type === 'shape' && <ShapeProperties el={only} />}
          {only?.type === 'border' && <BorderProperties el={only} />}
          {!only && <p className="px-5 pt-5 text-sm text-ink-soft">{chosen.length} things selected</p>}
          <Arrange el={only} />
        </>
      )}
    </div>
  );
}

const usePatch = (id: string) => {
  const update = useEditorStore((s) => s.update);
  return (patch: Partial<Record<string, unknown>>, mergeKey?: string) => update([id], patch, mergeKey && `${id}:${mergeKey}`);
};

export function ElementActions({ locked }: { locked: boolean }) {
  const { duplicateSelected, removeSelected, arrange, setLocked } = useEditorStore.getState();
  return (
    <div className="flex gap-1.5 border-b px-5 py-4" role="toolbar" aria-label="Element actions">
      <IconToggle label="Duplicate" onClick={duplicateSelected}><Copy /></IconToggle>
      <IconToggle label="Bring forward" onClick={() => arrange('forward')}><MoveUp /></IconToggle>
      <IconToggle label="Send backward" onClick={() => arrange('backward')}><MoveDown /></IconToggle>
      <IconToggle label={locked ? 'Unlock' : 'Lock'} active={locked} onClick={() => setLocked(!locked)}>{locked ? <Lock /> : <LockOpen />}</IconToggle>
      <IconToggle label="Delete" disabled={locked} hint={locked ? 'Unlock to delete' : 'Delete'} onClick={removeSelected}><Trash2 /></IconToggle>
    </div>
  );
}

function TextProperties({ el }: { el: TextElement }) {
  const patch = usePatch(el.id);
  const fields = useEditorStore((s) => s.document.fields);
  const editText = useEditorStore((s) => s.editText);
  const linked = fields.find((f) => f.key === solePlaceholder(el.text));
  useEffect(() => { fonts.forEach((f) => void loadFont(f.family).catch(() => undefined)); }, []);
  const setFamily = (fontFamily: string) =>
    patch({ fontFamily, bold: el.bold && supportsStyle(fontFamily, 'bold'), italic: el.italic && supportsStyle(fontFamily, 'italic') });
  const canBold = supportsStyle(el.fontFamily, 'bold');
  const canItalic = supportsStyle(el.fontFamily, 'italic');
  return (
    <>
      <Group title="Text">
        <div>
          <Label htmlFor="text-value" className="sr-only">Text</Label>
          <Textarea id="text-value" rows={3} value={resolveText(el.text, fields)} onChange={(e) => editText(el.id, e.target.value, `text:${el.id}`)} />
          {linked && <p className="mt-1.5 text-xs text-ink-soft">Linked to {linked.label} in Event details.</p>}
        </div>
        <Select aria-label="Font" value={el.fontFamily} onValueChange={setFamily} className="h-11 text-base" options={fonts.map((f) => ({ value: f.family, label: <span className="text-base" style={{ fontFamily: `"${f.family}"` }}>{f.family}{f.devanagari ? ' · अ' : ''}</span> }))} />
        <div className="grid grid-cols-[4.75rem_minmax(0,1fr)] items-end gap-3">
          <NumberField label="Size (pt)" value={(el.fontSize * 72) / 300} min={3} max={400} onChange={(pt) => patch({ fontSize: (pt * 300) / 72 })} />
          <div className="flex gap-1.5">
            <IconToggle label="Bold" active={el.bold} disabled={!canBold} hint={canBold ? 'Bold' : `${el.fontFamily} has no bold`} onClick={() => patch({ bold: !el.bold })}><Bold /></IconToggle>
            <IconToggle label="Italic" active={el.italic} disabled={!canItalic} hint={canItalic ? 'Italic' : `${el.fontFamily} has no italic`} onClick={() => patch({ italic: !el.italic })}><Italic /></IconToggle>
            <IconToggle label="Underline" active={el.underline} onClick={() => patch({ underline: !el.underline })}><Underline /></IconToggle>
            <IconToggle label="Capitals" active={el.uppercase} onClick={() => patch({ uppercase: !el.uppercase })}><CaseUpper /></IconToggle>
          </div>
        </div>
        <div className="flex gap-1.5" role="group" aria-label="Text alignment">
          <IconToggle label="Align text left" active={el.align === 'left'} onClick={() => patch({ align: 'left' })}><AlignLeft /></IconToggle>
          <IconToggle label="Align text center" active={el.align === 'center'} onClick={() => patch({ align: 'center' })}><AlignCenter /></IconToggle>
          <IconToggle label="Align text right" active={el.align === 'right'} onClick={() => patch({ align: 'right' })}><AlignRight /></IconToggle>
        </div>
        <SliderField label="Line height" value={el.lineHeight} display={el.lineHeight.toFixed(2)} min={0.7} max={2.5} step={0.05} onChange={(lineHeight) => patch({ lineHeight }, 'line')} />
        <SliderField label="Letter spacing" value={el.letterSpacing} display={String(el.letterSpacing)} min={-50} max={500} step={10} onChange={(letterSpacing) => patch({ letterSpacing }, 'spacing')} />
      </Group>
      <Group title="Color"><ColorField label="Text color" foils value={el.fill} onChange={(fill) => patch({ fill }, 'fill')} /></Group>
    </>
  );
}

const MASKS: { value: PhotoMask; label: string }[] = [{ value: 'none', label: 'Rectangle' }, { value: 'rounded', label: 'Rounded' }, { value: 'circle', label: 'Circle' }, { value: 'arch', label: 'Arch' }, { value: 'heart', label: 'Heart' }];
function ImageProperties({ el, onCrop }: { el: ImageElement; onCrop(id: string): void }) {
  const patch = usePatch(el.id);
  return (
    <Group title="Photo">
      <UploadButton label={el.src ? 'Replace photo' : 'Choose a photo'} onDone={(images) => { if (images[0]) addPhoto(images[0]); }} />
      {el.src && <Button variant="secondary" onClick={() => onCrop(el.id)}><Crop /> Crop</Button>}
      <div><Label>Frame shape</Label><Select aria-label="Frame shape" value={el.mask} onValueChange={(mask) => patch({ mask })} options={MASKS} /></div>
      <SliderField label="Border" value={el.borderWidth} display={`${Math.round(el.borderWidth)}`} min={0} max={60} step={2} onChange={(borderWidth) => patch({ borderWidth }, 'border')} />
      {el.borderWidth > 0 && <ColorField compact label="Border color" value={el.borderColor} onChange={(c) => patch({ borderColor: c }, 'border-color')} />}
    </Group>
  );
}

const SLOT_NAMES: Record<string, string> = { main: 'Main', dark: 'Shade', accent: 'Accent', light: 'Highlight', leaf: 'Leaves', leaf2: 'Light leaves', stem: 'Stems and lines', eye: 'Centre' };
function DecorationProperties({ el }: { el: Extract<DesignElement, { type: 'decoration' }> }) {
  const patch = usePatch(el.id);
  const art = decorationList.find((d) => d.id === el.asset);
  return (
    <Group title={art?.name ?? 'Decoration'}>
      <div className="flex gap-1.5">
        <IconToggle label="Flip horizontally" active={el.flipX} onClick={() => patch({ flipX: !el.flipX })}><FlipHorizontal2 /></IconToggle>
        <IconToggle label="Flip vertically" active={el.flipY} onClick={() => patch({ flipY: !el.flipY })}><FlipVertical2 /></IconToggle>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {Object.entries(art?.colors ?? {}).map(([slot, color]) => (
          <ColorField key={slot} compact label={SLOT_NAMES[slot] ?? slot.replace(/^./, (c) => c.toUpperCase())} value={el.colors[slot] ?? color} onChange={(c) => patch({ colors: { ...el.colors, [slot]: c } }, `color-${slot}`)} />
        ))}
      </div>
      {Object.keys(el.colors).length > 0 && <Button size="sm" variant="ghost" onClick={() => patch({ colors: {} })}>Use the original colors</Button>}
    </Group>
  );
}

function ShapeProperties({ el }: { el: Extract<DesignElement, { type: 'shape' }> }) {
  const patch = usePatch(el.id);
  const open = isOpenShape(el.shape);
  return (
    <Group title="Shape">
      {!open && <ColorField label="Fill" foils value={el.fill} onChange={(fill) => patch({ fill }, 'fill')} />}
      <SliderField label={open ? 'Thickness' : 'Outline'} value={el.strokeWidth} display={String(Math.round(el.strokeWidth))} min={open ? 1 : 0} max={40} onChange={(strokeWidth) => patch({ strokeWidth }, 'stroke')} />
      {(open || el.strokeWidth > 0) && <ColorField compact={!open} label={open ? 'Color' : 'Outline color'} value={el.stroke} onChange={(c) => { if (typeof c === 'string') patch({ stroke: c }, 'stroke-color'); }} />}
      {(el.shape === 'rect' || el.shape === 'rounded') && <SliderField label="Corner radius" value={el.radius} display={String(Math.round(el.radius))} min={0} max={Math.round(Math.min(el.width, el.height) / 2)} onChange={(radius) => patch({ radius }, 'radius')} />}
    </Group>
  );
}

function BorderProperties({ el }: { el: Extract<DesignElement, { type: 'border' }> }) {
  const patch = usePatch(el.id);
  return (
    <Group title="Border">
      <Select aria-label="Border style" value={el.style} onValueChange={(style) => patch({ style })} options={BORDERS.map((b) => ({ value: b.id, label: b.name }))} />
      <SliderField label="Thickness" value={el.thickness} display={String(Math.round(el.thickness))} min={1} max={24} onChange={(thickness) => patch({ thickness }, 'thickness')} />
      <ColorField label="Color" value={el.color} onChange={(color) => patch({ color }, 'color')} />
    </Group>
  );
}

const mm = (px: number) => fromPixels(px, 'mm');
function Arrange({ el }: { el: DesignElement | null }) {
  const { update, selection, arrange } = useEditorStore.getState();
  const doc = useEditorStore((s) => s.document);
  const opacity = el?.opacity ?? doc.elements.find((e) => e.id === selection[0])?.opacity ?? 1;
  const resize = (axis: 'width' | 'height', value: number) => {
    if (!el) return;
    const size = Math.max(4, toPixels(value, 'mm'));
    if (el.type === 'decoration') {
      const k = size / el[axis];
      update([el.id], { width: el.width * k, height: el.height * k });
    } else update([el.id], { [axis]: size });
  };
  return (
    <>
      <Group title="Transparency"><SliderField label="Opacity" value={opacity} display={`${Math.round(opacity * 100)}%`} min={0} max={1} step={0.01} onChange={(v) => update(selection, { opacity: v }, 'opacity')} /></Group>
      <Group title="Position">
        <div className="grid grid-cols-6 gap-1.5" role="group" aria-label="Align on the card">
          <IconToggle label="Left edge" onClick={() => alignToCard('left')}><AlignStartVertical /></IconToggle>
          <IconToggle label="Centre across" onClick={() => alignToCard('center')}><AlignCenterVertical /></IconToggle>
          <IconToggle label="Right edge" onClick={() => alignToCard('right')}><AlignEndVertical /></IconToggle>
          <IconToggle label="Top edge" onClick={() => alignToCard('top')}><AlignStartHorizontal /></IconToggle>
          <IconToggle label="Middle" onClick={() => alignToCard('middle')}><AlignCenterHorizontal /></IconToggle>
          <IconToggle label="Bottom edge" onClick={() => alignToCard('bottom')}><AlignEndHorizontal /></IconToggle>
        </div>
        <div className="flex gap-1.5">
          <Button size="sm" variant="ghost" className="flex-1 bg-mist" onClick={() => arrange('front')}><BringToFront /> To front</Button>
          <Button size="sm" variant="ghost" className="flex-1 bg-mist" onClick={() => arrange('back')}><SendToBack /> To back</Button>
        </div>
        {el && (
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="From left" suffix="mm" value={mm(el.x)} onChange={(v) => update([el.id], { x: toPixels(v, 'mm') })} />
            <NumberField label="From top" suffix="mm" value={mm(el.y)} onChange={(v) => update([el.id], { y: toPixels(v, 'mm') })} />
            <NumberField label="Width" suffix="mm" min={0.5} value={mm(el.width)} onChange={(v) => resize('width', v)} />
            {el.type !== 'text' && <NumberField label="Height" suffix="mm" min={0.5} value={mm(el.height)} onChange={(v) => resize('height', v)} />}
            <NumberField label="Rotation" suffix="°" min={-360} max={360} value={el.angle} onChange={(angle) => update([el.id], { angle })} />
          </div>
        )}
      </Group>
    </>
  );
}

function CardProperties() {
  const doc = useEditorStore((s) => s.document);
  const commit = useEditorStore((s) => s.commit);
  const size = matchSize(doc);
  const orientation = doc.width > doc.height ? 'landscape' : 'portrait';
  const resize = (w: number, h: number) => commit((d) => resizeDocument(d, w, h));
  return (
    <>
      <Group title="Card size">
        <Select aria-label="Card size" value={size} onValueChange={(id) => { if (id !== 'custom') { const s = sizeFor(id, orientation); resize(s.width, s.height); } }} options={[...CARD_SIZES.map((s) => ({ value: s.id, label: `${s.name}, ${s.detail}` })), ...(size === 'custom' ? [{ value: 'custom', label: 'Custom size' }] : [])]} />
        {doc.width !== doc.height && (
          <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Orientation">
            {(['portrait', 'landscape'] as const).map((o) => <Button key={o} size="sm" variant={o === orientation ? 'primary' : 'ghost'} className={o === orientation ? 'bg-ink hover:bg-ink' : 'bg-mist'} aria-pressed={o === orientation} onClick={() => { if (o !== orientation) resize(doc.height, doc.width); }}>{o === 'portrait' ? 'Portrait' : 'Landscape'}</Button>)}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Width" suffix="in" min={1} max={16} value={fromPixels(doc.width, 'in')} onChange={(v) => resize(toPixels(v, 'in'), doc.height)} />
          <NumberField label="Height" suffix="in" min={1} max={16} value={fromPixels(doc.height, 'in')} onChange={(v) => resize(doc.width, toPixels(v, 'in'))} />
        </div>
        <p className="text-sm text-ink-soft">{describeSize(doc)}. Artwork moves to fit, and nothing is stretched.</p>
      </Group>
      <Group title="Getting started"><p className="text-sm leading-relaxed text-ink-soft">Select something on the card to change it. Double-click text to edit it, or a photo to crop it.</p></Group>
      <Group title="Keyboard shortcuts">
        <dl className="grid gap-2 text-sm max-lg:hidden">{SHORTCUTS.map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-ink-soft">{v}</dt><dd className="font-semibold">{k}</dd></div>)}</dl>
      </Group>
    </>
  );
}
