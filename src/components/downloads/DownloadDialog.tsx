import { Download, FileCode2, FileText, Image as ImageIcon, Printer, Share2, Sparkles, TriangleAlert } from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import CardPreview from '@/components/common/CardPreview';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { pagesOf, resizeDocument } from '@/features/editor/document';
import { CARD_SIZES, describeSize, sizeFor, toPixels } from '@/features/exports/sizes';
import { emptyPhotoFrames, exportDocument, exportFileName, lowResolutionPhotos, RASTER_DPI, type ExportFormat, type RasterQuality } from '@/services/exportService';
import { addSiteLink, SITE_LINK_TEXT } from '@/features/exports/siteLink';
import { getPreferences, setPreferences } from '@/services/storageService';
import { getCategory, getTemplate } from '@/services/templateService';
import type { CardDocument } from '@/types';
import { cn, downloadBlob } from '@/utils';

type Choice = 'print' | 'high' | 'standard' | 'svg';
const CHOICES: { id: Choice; icon: ReactNode; title: string; body: string }[] = [
  { id: 'print', icon: <FileText />, title: 'Print-ready PDF', body: 'Sharp vectors at the exact paper size' },
  { id: 'high', icon: <Sparkles />, title: 'High resolution', body: 'A 300 DPI picture for photo printing' },
  { id: 'standard', icon: <ImageIcon />, title: 'Standard download', body: 'A lighter picture for chats and email' },
  { id: 'svg', icon: <FileCode2 />, title: 'SVG', body: 'Vectors for design software' },
];

export interface DownloadTarget { document: CardDocument; name: string; templateId: string | null }

export function DownloadDialog({ target, onClose }: { target: DownloadTarget | null; onClose(): void }) {
  return (
    <Dialog open={target !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-4xl">{target && <DownloadForm {...target} />}</DialogContent>
    </Dialog>
  );
}

function DownloadForm({ document: doc, name, templateId }: DownloadTarget) {
  const [choice, setChoice] = useState<Choice>(() => CHOICES.find((c) => c.id === getPreferences().lastFormat)?.id ?? 'print');
  const [picture, setPicture] = useState<'png' | 'jpg'>('png');
  const [which, setWhich] = useState<'both' | '1' | '2'>('both');
  const [size, setSize] = useState('original');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(doc.width > doc.height ? 'landscape' : 'portrait');
  const [custom, setCustom] = useState({ width: '6', height: '8', unit: 'in' as 'in' | 'mm' });
  const [bleed, setBleed] = useState(false);
  const [siteLink, setSiteLink] = useState(() => !getPreferences().hideSiteLink);
  const [busy, setBusy] = useState<'download' | 'share' | 'print' | null>(null);

  const customPixels = { width: toPixels(Number(custom.width), custom.unit), height: toPixels(Number(custom.height), custom.unit) };
  const customValid = [customPixels.width, customPixels.height].every((v) => v >= 300 && v <= 4800);
  const card = useMemo(() => {
    if (size === 'original') return doc;
    if (size === 'custom') return customValid ? resizeDocument(doc, customPixels.width, customPixels.height) : doc;
    const s = sizeFor(size, orientation);
    return resizeDocument(doc, s.width, s.height);
  }, [doc, size, orientation, customValid, customPixels.width, customPixels.height]);

  const [linked, setLinked] = useState<{ from: CardDocument; card: CardDocument } | null>(null);
  useEffect(() => {
    if (!siteLink) return;
    let current = true;
    void addSiteLink(card).then((made) => { if (current) setLinked({ from: card, card: made }); }).catch(() => undefined);
    return () => { current = false; };
  }, [card, siteLink]);
  const shown = siteLink && linked?.from === card ? linked.card : card;
  const pages = useMemo(() => pagesOf(shown), [shown]);
  const raster = choice === 'high' || choice === 'standard';
  const quality: RasterQuality = choice === 'standard' ? 'standard' : 'high';
  const format: ExportFormat = choice === 'print' ? 'pdf' : choice === 'svg' ? 'svg' : picture;
  const template = getTemplate(templateId);
  const category = template && getCategory(template.category)?.name;
  const renamed = template && template.name !== name;
  const filename = exportFileName(category, renamed ? [] : doc.fields, name, format);
  // A PDF holds both pages. Pictures hold one each.
  const files = format === 'pdf' || pages.length === 1
    ? [{ page: null, filename }]
    : pages.map((_, i) => ({ page: i, filename: filename.replace(/(\.\w+)$/, `-page-${i + 1}$1`) })).filter((_, i) => which === 'both' || which === String(i + 1));
  const pixels = `${Math.round((card.width * RASTER_DPI[quality]) / 300)} × ${Math.round((card.height * RASTER_DPI[quality]) / 300)} pixels`;
  const missing = emptyPhotoFrames(card);
  const blurry = lowResolutionPhotos(card);
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator;

  const run = async (kind: 'download' | 'share' | 'print') => {
    setBusy(kind);
    try {
      const finished = siteLink ? await addSiteLink(card) : card;
      if (kind === 'print') {
        printPdf(await exportDocument(finished, { format: 'pdf' }));
      } else {
        const made: File[] = [];
        for (const f of files) {
          const blob = await exportDocument(f.page === null ? finished : pagesOf(finished)[f.page], { format, quality, bleed: bleed && format === 'pdf' });
          made.push(new File([blob], f.filename, { type: blob.type }));
        }
        setPreferences({ lastFormat: choice });
        if (kind === 'share' && navigator.canShare?.({ files: made })) {
          await navigator.share({ files: made, title: name });
        } else {
          for (const file of made) downloadBlob(file, file.name);
          toast.success(kind === 'share' ? 'This browser cannot share that file type, so it was downloaded instead.' : `Saved as ${made.map((f) => f.name).join(' and ')}`);
        }
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        toast.error(error instanceof Error ? error.message : 'The download failed. Please try again.');
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="grid gap-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <div className="grid content-center justify-items-center gap-3 rounded-2xl bg-mist p-5 max-md:hidden">
        {pages.map((page, i) => <CardPreview key={i} document={page} width={640} label={pages.length > 1 ? `Page ${i + 1} preview, ${describeSize(card)}` : `Preview, ${describeSize(card)}`} className={cn('w-auto max-w-full rounded shadow-lift', pages.length > 1 ? 'max-h-[14rem]' : 'max-h-[24rem]')} />)}
        <p className="text-sm text-ink-soft">{describeSize(card)}{pages.length > 1 && ', 2 pages'}</p>
      </div>
      <div>
        <DialogTitle>Download your invitation</DialogTitle>
        <DialogDescription className="mt-1">Files are made on your device. Nothing is uploaded.</DialogDescription>
        <div role="radiogroup" aria-label="File type" className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {CHOICES.map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={choice === c.id} onClick={() => setChoice(c.id)} className={cn('flex gap-3 rounded-2xl border p-3.5 text-left transition-colors [&_svg]:mt-0.5 [&_svg]:size-5 [&_svg]:shrink-0', choice === c.id ? 'border-rani bg-blush [&_svg]:text-rani' : 'border-ink/20 hover:border-ink/45')}>
              {c.icon}<span><span className="block font-semibold">{c.title}</span><span className="block text-sm text-ink-soft">{c.body}</span></span>
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className={cn(!raster && 'sm:col-span-2')}>
            <Label>Size</Label>
            <Select aria-label="Size" value={size} onValueChange={setSize} options={[{ value: 'original', label: 'As designed' }, ...CARD_SIZES.map((s) => ({ value: s.id, label: `${s.name}, ${s.detail}` })), { value: 'custom', label: 'Custom size' }]} />
          </div>
          {raster && <div><Label>Picture type</Label><Select aria-label="Picture type" value={picture} onValueChange={(v) => setPicture(v as 'png' | 'jpg')} options={[{ value: 'png', label: 'PNG, best quality' }, { value: 'jpg', label: 'JPG, smaller file' }]} /></div>}
          {pages.length > 1 && format !== 'pdf' && <div className="sm:col-span-2"><Label>Pages</Label><Select aria-label="Pages" value={which} onValueChange={(v) => setWhich(v as typeof which)} options={[{ value: 'both', label: 'Both pages, as two files' }, { value: '1', label: 'Page 1 only' }, { value: '2', label: 'Page 2 only' }]} /></div>}
          {size !== 'original' && size !== 'custom' && size !== 'square' && <div><Label>Orientation</Label><Select aria-label="Orientation" value={orientation} onValueChange={(v) => setOrientation(v as 'portrait' | 'landscape')} options={[{ value: 'portrait', label: 'Portrait' }, { value: 'landscape', label: 'Landscape' }]} /></div>}
          {size === 'custom' && (
            <div className="grid grid-cols-3 gap-2.5 sm:col-span-2">
              <div><Label htmlFor="custom-w">Width</Label><Input id="custom-w" inputMode="decimal" value={custom.width} aria-invalid={!customValid} onChange={(e) => setCustom({ ...custom, width: e.target.value })} /></div>
              <div><Label htmlFor="custom-h">Height</Label><Input id="custom-h" inputMode="decimal" value={custom.height} aria-invalid={!customValid} onChange={(e) => setCustom({ ...custom, height: e.target.value })} /></div>
              <div><Label>Unit</Label><Select aria-label="Unit" value={custom.unit} onValueChange={(v) => setCustom({ ...custom, unit: v as 'in' | 'mm' })} options={[{ value: 'in', label: 'Inches' }, { value: 'mm', label: 'Millimetres' }]} /></div>
              {!customValid && <p className="col-span-3 text-sm text-red-700">Each side needs to be between 1 and 16 inches (25 to 406 mm).</p>}
            </div>
          )}
        </div>
        {choice === 'print' && (
          <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" checked={bleed} onChange={(e) => setBleed(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-rani" />
            <span><span className="font-semibold">Add 3 mm bleed and crop marks</span><span className="block text-ink-soft">For a print shop. Leave this off when you print at home.</span></span>
          </label>
        )}
        <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" checked={siteLink} onChange={(e) => { setSiteLink(e.target.checked); setPreferences({ hideSiteLink: !e.target.checked }); }} className="mt-0.5 size-5 shrink-0 accent-rani" />
          <span><span className="font-semibold">Add a small torancards.com link</span><span className="block text-ink-soft">“{SITE_LINK_TEXT}” at the bottom{pages.length > 1 && ' of page 2'}. It helps others find us. Untick to leave it off, free.</span></span>
        </label>
        {raster && <p className="mt-4 text-sm text-ink-soft">{pixels}</p>}
        {(missing > 0 || blurry > 0) && (
          <p className="mt-4 flex gap-2.5 rounded-2xl bg-marigold-soft px-4 py-3 text-sm"><TriangleAlert className="size-5 shrink-0 text-[#8a5200]" aria-hidden />
            <span>{missing > 0 && 'A photo frame is still empty and will be left out. '}{blurry > 0 && 'One of your photos is small and may look soft in print.'}</span></p>
        )}
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Button size="lg" disabled={busy !== null || (size === 'custom' && !customValid)} onClick={() => void run('download')}><Download /> {busy === 'download' ? 'Preparing your file' : 'Download'}</Button>
          <Button size="lg" variant="secondary" disabled={busy !== null} onClick={() => void run('print')}><Printer /> Print</Button>
          {canShare && <Button size="lg" variant="secondary" disabled={busy !== null} onClick={() => void run('share')}><Share2 /> Share</Button>}
        </div>
        <p className="mt-3 truncate text-sm text-ink-soft" title={files.map((f) => f.filename).join(', ')}>{files.map((f) => f.filename).join(', ')}</p>
      </div>
    </div>
  );
}

/** Open the system print window for a PDF, or a new tab where that is blocked. */
function printPdf(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0';
  frame.title = 'Print preview';
  frame.onload = () => {
    try {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
    } catch {
      window.open(url, '_blank');
    }
  };
  frame.src = url;
  document.body.append(frame);
  setTimeout(() => { frame.remove(); URL.revokeObjectURL(url); }, 120_000);
}
