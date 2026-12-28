import {
  CalendarHeart, ChevronDown, Download, Ellipsis, Eye, FileDown, Flower2, FolderHeart, Image as ImageIcon, LayoutTemplate, Link2, Paintbrush,
  Redo2, RotateCcw, Save, Shapes, SlidersHorizontal, Type, Undo2, Upload,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { AccountButton } from '@/components/account/AccountButton';
import { ShareDialog } from '@/components/account/ShareDialog';
import CardPreview from '@/components/common/CardPreview';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { LogoMark } from '@/components/common/Logo';
import { PageLoader } from '@/components/common/PageLoader';
import { DownloadDialog, type DownloadTarget } from '@/components/downloads/DownloadDialog';
import { CanvasStage, type StageHandle } from '@/components/editor/CanvasStage';
import { CropDialog } from '@/components/editor/CropDialog';
import { EventDetailsPanel } from '@/components/editor/EventDetailsPanel';
import { BackgroundPanel, DecorationsPanel, ImagesPanel, ShapesPanel, TemplatesPanel, TextPanel, UploadsPanel } from '@/components/editor/panels';
import { PropertiesPanel } from '@/components/editor/PropertiesPanel';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tooltip } from '@/components/ui/tooltip';
import { accountsEnabled } from '@/data/site';
import { pagesOf } from '@/features/editor/document';
import { useDesignSession } from '@/hooks/useDesignSession';
import { useEditorShortcuts } from '@/hooks/useEditorShortcuts';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { getDesign, serializeDesign } from '@/services/storageService';
import { loadTemplateDocument } from '@/services/templateService';
import { useAccountStore } from '@/store/accountStore';
import { useEditorStore, type SaveState } from '@/store/editorStore';
import { cn, downloadBlob, slugify } from '@/utils';

const TOOLS: { id: string; label: string; icon: ReactNode; panel: () => ReactNode }[] = [
  { id: 'details', label: 'Details', icon: <CalendarHeart />, panel: () => <EventDetailsPanel /> },
  { id: 'templates', label: 'Templates', icon: <LayoutTemplate />, panel: () => <TemplatesPanel /> },
  { id: 'text', label: 'Text', icon: <Type />, panel: () => <TextPanel /> },
  { id: 'images', label: 'Images', icon: <ImageIcon />, panel: () => <ImagesPanel /> },
  { id: 'background', label: 'Background', icon: <Paintbrush />, panel: () => <BackgroundPanel /> },
  { id: 'shapes', label: 'Shapes', icon: <Shapes />, panel: () => <ShapesPanel /> },
  { id: 'decorations', label: 'Decorations', icon: <Flower2 />, panel: () => <DecorationsPanel /> },
  { id: 'uploads', label: 'Uploads', icon: <Upload />, panel: () => <UploadsPanel /> },
];

const SAVE_LABEL: Record<SaveState, string> = {
  clean: 'No changes yet', dirty: 'Unsaved changes', saving: 'Saving', saved: 'Saved on this device', error: 'Not saved',
};

/** Where the open design is kept, in words. */
function useSaveLabel(): string {
  const saveState = useEditorStore((s) => s.saveState);
  const designId = useEditorStore((s) => s.designId);
  const { user, expired, sync, pending } = useAccountStore();
  const [owned, setOwned] = useState(false);
  useEffect(() => {
    let current = true;
    void getDesign(designId).then((d) => { if (current) setOwned(Boolean(d?.ownerId)); }, () => undefined);
    return () => { current = false; };
  }, [designId, saveState, user, pending]);
  if (saveState !== 'saved' || !user || !owned) return SAVE_LABEL[saveState];
  if (!pending.has(designId)) return 'Saved to your account';
  if (expired) return 'Saved here. Sign in again to sync';
  if (sync === 'offline') return 'Saved here. Will sync when online';
  return sync === 'error' ? 'Saved here, not in your account' : 'Saving to your account';
}

export default function EditorPage() {
  const session = useDesignSession();
  if (session.status === 'loading') return <PageLoader label="Opening your design" />;
  if (session.status === 'missing') {
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <h1 className="display text-3xl">We could not find that design</h1>
          <p className="mx-auto mt-3 max-w-md text-ink-soft">{accountsEnabled ? 'If it belongs to your account, sign in first. Designs made without an account stay in the browser where they were made.' : 'Designs live in the browser where they were made. If you made this one on another device, export it there and import it in My Designs.'}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3"><Button asChild><Link to="/my-designs">My designs</Link></Button><Button asChild variant="secondary"><Link to="/templates">Browse templates</Link></Button></div>
        </div>
      </div>
    );
  }
  return <ErrorBoundary><Editor save={session.save} /></ErrorBoundary>;
}

function Editor({ save }: { save(): Promise<boolean> }) {
  const desktop = useMediaQuery('(min-width: 1024px)');
  const [tool, setTool] = useState<string | null>(() => (desktop ? (useEditorStore.getState().templateId ? 'details' : 'templates') : null));
  const [crop, setCrop] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [download, setDownload] = useState<DownloadTarget | null>(null);
  const [sharing, setSharing] = useState(false);
  const stage = useRef<StageHandle>(null);
  const designId = useEditorStore((s) => s.designId);
  const document = useEditorStore((s) => s.document);
  const pages = useMemo(() => pagesOf(document), [document]);
  const name = useEditorStore((s) => s.name);
  const templateId = useEditorStore((s) => s.templateId);
  const saveState = useEditorStore((s) => s.saveState);
  const saveLabel = useSaveLabel();
  const canUndo = useEditorStore((s) => s.past.length > 0);
  const canRedo = useEditorStore((s) => s.future.length > 0);
  const hasSelection = useEditorStore((s) => s.selection.length > 0);
  const { undo, redo, rename } = useEditorStore.getState();

  const saveNow = useCallback(() => {
    // A design that was only opened is worth keeping once someone presses Save.
    if (useEditorStore.getState().saveState === 'clean') useEditorStore.setState({ saveState: 'dirty' });
    void save().then((ok) => { if (!ok) return;
      const { user, open } = useAccountStore.getState();
      if (user) toast.success('Saved');
      else toast.success('Saved on this device, in this browser', accountsEnabled ? { action: { label: 'Sign in to keep it', onClick: () => open('sign-in') } } : undefined);
    });
  }, [save]);
  const zoomBy = useCallback((f: number) => stage.current?.zoomBy(f), []);
  const isEditingText = useCallback(() => stage.current?.isEditingText() ?? false, []);
  useEditorShortcuts({ save: saveNow, zoomBy, isEditingText });

  const openImage = useCallback((id: string) => {
    const el = useEditorStore.getState().document.elements.find((e) => e.id === id);
    if (el?.type !== 'image') return;
    useEditorStore.getState().select([id]);
    if (el.src) setCrop(id);
    else setTool('images');
  }, []);

  const reset = async () => {
    const s = useEditorStore.getState();
    try {
      const original = s.templateId ? await loadTemplateDocument(s.templateId) : s.original;
      s.commit(() => original);
      s.select([]);
      toast.success('Back to the original design', { action: { label: 'Undo', onClick: () => useEditorStore.getState().undo() } });
    } catch {
      toast.error('The original design could not be loaded. Check your connection and try again.');
    }
  };
  const exportFile = () => downloadBlob(new Blob([serializeDesign(name, templateId, document)], { type: 'application/json' }), `${slugify(name) || 'invitation'}.torancards.json`);
  const active = TOOLS.find((t) => t.id === tool);
  const toggle = (id: string) => setTool((t) => (t === id ? null : id));

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-white">
      <h1 className="sr-only">Invitation editor</h1>
      <header className="flex h-16 shrink-0 items-center gap-1.5 border-b px-3 sm:gap-2 sm:px-4">
        <Tooltip label="Home"><Link to="/" aria-label="Toran Cards home" className="mr-1 shrink-0 rounded-xl"><LogoMark /></Link></Tooltip>
        <div className="min-w-0 max-sm:hidden">
          <input aria-label="Design name" value={name} maxLength={100} onChange={(e) => rename(e.target.value)} className="block w-44 truncate rounded-lg px-2 py-0.5 font-semibold hover:bg-mist focus:bg-mist xl:w-64" />
          <p role="status" className={cn('px-2 text-xs', saveState === 'error' ? 'text-red-700' : 'text-ink-soft')}>{saveLabel}</p>
        </div>
        <div className="flex sm:ml-3">
          <Tool label="Undo" disabled={!canUndo} onClick={undo}><Undo2 /></Tool>
          <Tool label="Redo" disabled={!canRedo} onClick={redo}><Redo2 /></Tool>
          <Tool label="Reset" className="max-md:hidden" onClick={() => void reset()}><RotateCcw /></Tool>
        </div>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <Button variant="ghost" className="max-md:size-11 max-md:px-0" onClick={saveNow} aria-label="Save"><Save /><span className="max-md:hidden">Save</span></Button>
          <Button variant="secondary" className="max-md:size-11 max-md:border-0 max-md:px-0" onClick={() => setPreview(true)} aria-label="Preview"><Eye /><span className="max-md:hidden">Preview</span></Button>
          <Button onClick={() => setDownload({ document, name, templateId })} aria-label="Download" className="max-sm:size-11 max-sm:px-0"><Download /><span className="max-sm:hidden">Download</span></Button>
          {accountsEnabled && <Button variant="soft" onClick={() => setSharing(true)} aria-label="Share link" className="max-xl:size-11 max-xl:px-0 max-sm:hidden"><Link2 /><span className="max-xl:hidden">Share link</span></Button>}
          <AccountButton compact />
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label="More"><Ellipsis /></Button></DropdownMenuTrigger>
            <DropdownMenuContent>
              {accountsEnabled && <DropdownMenuItem className="sm:hidden" onSelect={() => setSharing(true)}><Link2 /> Share link</DropdownMenuItem>}
              <DropdownMenuItem onSelect={() => void reset()}><RotateCcw /> Reset to original</DropdownMenuItem>
              <DropdownMenuItem onSelect={exportFile}><FileDown /> Export design file</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild><Link to="/my-designs"><FolderHeart /> My designs</Link></DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 max-lg:flex-col-reverse">
        <nav aria-label="Editor tools" className="flex shrink-0 border-line max-lg:overflow-x-auto max-lg:border-t max-lg:pb-[env(safe-area-inset-bottom)] lg:w-21 lg:flex-col lg:overflow-y-auto lg:border-r lg:py-2">
          {!desktop && <RailButton label="Edit" icon={<SlidersHorizontal />} active={tool === 'properties'} highlight={hasSelection} onClick={() => toggle('properties')} />}
          {TOOLS.map((t) => <RailButton key={t.id} label={t.label} icon={t.icon} active={tool === t.id} onClick={() => toggle(t.id)} />)}
        </nav>

        {desktop ? (
          active && <aside aria-label={active.label} className="flex w-80 shrink-0 flex-col border-r"><h2 className="px-5 pt-5 text-lg font-semibold">{active.label === 'Details' ? 'Event details' : active.label}</h2><div className="min-h-0 flex-1 overflow-y-auto">{active.panel()}</div></aside>
        ) : (
          (active || tool === 'properties') && (
            <aside aria-label={active?.label ?? 'Edit'} className="flex h-[42dvh] shrink-0 animate-rise flex-col rounded-t-3xl border-t bg-white shadow-lift">
              <div className="flex items-center justify-between px-5 pt-2"><h2 className="font-semibold">{active ? (active.id === 'details' ? 'Event details' : active.label) : hasSelection ? 'Edit' : 'Card'}</h2><Button variant="ghost" size="icon" className="size-11" aria-label="Close panel" onClick={() => setTool(null)}><ChevronDown /></Button></div>
              <div className="min-h-0 flex-1 overflow-y-auto">{active ? active.panel() : <PropertiesPanel onCrop={setCrop} />}</div>
            </aside>
          )
        )}

        <CanvasStage ref={stage} onOpenImage={openImage} />

        {desktop && <aside aria-label="Properties" className="w-76 shrink-0 overflow-y-auto border-l"><PropertiesPanel onCrop={setCrop} /></aside>}
      </div>

      <CropDialog id={crop} onClose={() => setCrop(null)} />
      <Dialog open={preview} onOpenChange={setPreview}>
        <DialogContent className="sm:max-w-3xl">
          <DialogTitle>Preview</DialogTitle>
          <DialogDescription className="mt-1">This is how your card will look when it is downloaded.</DialogDescription>
          <div className="mt-5 grid place-items-center gap-5 rounded-2xl bg-mist p-4 sm:p-8">{pages.map((page, i) => <CardPreview key={i} document={page} width={1100} label={i ? 'Your finished invitation, page 2' : 'Your finished invitation'} className="max-h-[66dvh] w-auto max-w-full rounded shadow-lift" />)}</div>
          <div className="mt-5 flex justify-end"><Button onClick={() => { setPreview(false); setDownload({ document, name, templateId }); }}><Download /> Download</Button></div>
        </DialogContent>
      </Dialog>
      <DownloadDialog target={download} onClose={() => setDownload(null)} />
      {accountsEnabled && <ShareDialog open={sharing} onClose={() => setSharing(false)} designId={designId} templateId={templateId} document={document} name={name} save={save} />}
    </div>
  );
}

const Tool = ({ label, onClick, disabled, children, className }: { label: string; onClick(): void; disabled?: boolean; children: ReactNode; className?: string }) => (
  <Tooltip label={label}><Button variant="ghost" size="icon" aria-label={label} disabled={disabled} onClick={onClick} className={className}>{children}</Button></Tooltip>
);

const RailButton = ({ label, icon, active, highlight, onClick }: { label: string; icon: ReactNode; active: boolean; highlight?: boolean; onClick(): void }) => (
  <button
    type="button" aria-pressed={active} onClick={onClick}
    className={cn('relative grid shrink-0 justify-items-center gap-1 rounded-2xl py-2.5 text-[0.72rem] font-semibold transition-colors max-lg:min-w-18 max-lg:px-2 lg:mx-1.5 [&_svg]:size-5.5', active ? 'bg-blush text-rani-dark' : 'text-ink-soft hover:bg-mist hover:text-ink')}
  >
    {icon}{label}
    {highlight && !active && <span className="absolute top-1.5 right-5 size-2.5 rounded-full bg-rani" aria-hidden />}
  </button>
);
