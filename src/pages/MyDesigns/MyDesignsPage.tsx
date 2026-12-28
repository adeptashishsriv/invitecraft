import { CloudCheck, CloudUpload, Copy, Download, Ellipsis, FileDown, HardDrive, Link2, Pencil, RefreshCw, Trash2, Upload } from 'lucide-react';
import { Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { SyncStatus } from '@/components/account/AccountDialog';
import type { DownloadTarget } from '@/components/downloads/DownloadDialog';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input, Label } from '@/components/ui/input';
import { accountsEnabled } from '@/data/site';
import { confirmLink, listLinks } from '@/features/account/share';
import type { SharedLink } from '@/features/account/types';
import { claimDesigns, deleteDesign, DESIGNS_CHANGED, duplicateDesign, listDesigns, parseDesignFile, renameDesign, saveDesign, serializeDesign } from '@/services/storageService';
import { useAccountStore } from '@/store/accountStore';
import type { SavedDesign } from '@/types';
import { cn, createId, debounce, downloadBlob, slugify } from '@/utils';
import { lazyLoad } from '@/utils/lazyLoad';

const DownloadDialog = lazyLoad(() => import('@/components/downloads/DownloadDialog').then((m) => ({ default: m.DownloadDialog })));
const ShareDialog = lazyLoad(() => import('@/components/account/ShareDialog').then((m) => ({ default: m.ShareDialog })));

/** Designs on this page are stored already. */
const stored = () => Promise.resolve(true);

export function MyDesignsPage() {
  const [designs, setDesigns] = useState<SavedDesign[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [renaming, setRenaming] = useState<SavedDesign | null>(null);
  const [deleting, setDeleting] = useState<SavedDesign | null>(null);
  const [download, setDownload] = useState<DownloadTarget | null>(null);
  const [sharing, setSharing] = useState<SavedDesign | null>(null);
  /** Null until the account has told us. */
  const [links, setLinks] = useState<ReadonlyMap<string, SharedLink> | null>(null);
  const [unknown, setUnknown] = useState(false);
  const [onlyShared, setOnlyShared] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const refresh = useCallback(() => listDesigns().then(setDesigns, () => setFailed(true)), []);
  const user = useAccountStore((s) => s.user);
  const pending = useAccountStore((s) => s.pending);
  const openAccount = useAccountStore((s) => s.open);
  const sync = useAccountStore((s) => s.sync);
  const userId = useAccountStore((s) => (s.user && !s.expired ? s.user.id : null));
  useEffect(() => {
    void refresh();
    // Designs also arrive from the account while this page is open.
    const update = debounce(() => void refresh(), 150);
    window.addEventListener(DESIGNS_CHANGED, update);
    return () => { update.cancel(); window.removeEventListener(DESIGNS_CHANGED, update); };
  }, [refresh, user]);
  const refreshLinks = useCallback(async () => {
    if (!userId) { setLinks(null); setUnknown(false); return; }
    const found = await listLinks(userId).catch(() => null);
    // Someone else may have signed in meanwhile.
    if (useAccountStore.getState().user?.id !== userId) return;
    if (found) setLinks(found);
    setUnknown(!found);
  }, [userId]);
  // A sync can bring designs from other devices, and ends the links of deleted ones.
  useEffect(() => { if (sync !== 'syncing') void refreshLinks(); }, [sync, refreshLinks]);
  const shared = (designs ?? []).filter((d) => links?.has(d.id));
  const filtered = onlyShared && Boolean(links?.size);
  /** Shared from another device, where the design itself could not be saved to the account. */
  const elsewhere = designs && links && sync === 'idle' ? [...links.keys()].filter((id) => !pending.has(id) && !designs.some((d) => d.id === id)).length : 0;
  const rename = async (design: SavedDesign, name: string) => {
    const next = await renameDesign(design.id, name);
    // The name is not on the card, so the link still shows the latest version.
    if (next && userId && links?.get(design.id)?.updatedAt === design.updatedAt) {
      await confirmLink(userId, design.id, next.updatedAt).then(refreshLinks, () => undefined);
    }
  };
  const loose = user ? (designs ?? []).filter((d) => !d.ownerId) : [];
  const claim = (ids: string[]) => act(() => (user ? claimDesigns(ids, user.id) : Promise.resolve()), ids.length === 1 ? 'Added to your account' : `${ids.length} designs added to your account`);

  const importFile = async (file: File) => {
    try {
      const design = parseDesignFile(await file.text());
      const { makeThumbnail } = await import('@/hooks/useDesignSession');
      await saveDesign({ ...design, id: createId(), thumbnail: await makeThumbnail(design.document) });
      await refresh();
      toast.success(`Imported ${design.name}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'That file could not be imported.');
    }
  };
  const act = async (job: () => Promise<unknown>, done: string) => {
    try {
      await job();
      await refresh();
      toast.success(done);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'That did not work. Please try again.');
    }
  };

  return (
    <>
      <PageHeader title="My designs">
        {user ? (
          <div className="flex items-start gap-3 text-base"><CloudCheck className="mt-0.5 size-5 shrink-0 text-rani" aria-hidden /><div><p>Designs in your account are available wherever you sign in as {user.email}.</p><SyncStatus className="mt-1" /></div></div>
        ) : (
          <p className="flex items-start gap-3 text-base"><HardDrive className="mt-1 size-5 shrink-0 text-rani" aria-hidden /><span>These designs are saved in this browser, on this device only. They do not sync to your other devices, and clearing your browser data removes them. {accountsEnabled ? 'Sign in to keep them in an account, or export a design file as a backup.' : 'Export a design file to keep a backup.'}</span></p>
        )}
      </PageHeader>
      <div className="wrap">
        <div className="mb-8 flex flex-wrap gap-3">
          <Button asChild><Link to="/templates">Start a new design</Link></Button>
          {accountsEnabled && !user && <Button variant="soft" onClick={() => openAccount('sign-in')}><CloudUpload /> Sign in to save to an account</Button>}
          {loose.length > 0 && <Button variant="soft" onClick={() => void claim(loose.map((d) => d.id))}><CloudUpload /> Add {loose.length} browser-only {loose.length === 1 ? 'design' : 'designs'} to my account</Button>}
          <Button variant="secondary" onClick={() => input.current?.click()}><Upload /> Import design file</Button>
          <input ref={input} type="file" accept=".json,application/json" hidden data-testid="design-input" onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) void importFile(file); }} />
        </div>
        {failed && <p role="alert" className="rounded-card bg-marigold-soft p-6">This browser is not letting Toran Cards store designs. Private browsing can cause this. You can still create a card and download it.</p>}
        {designs?.length === 0 && (
          <div className="rounded-card bg-mist px-6 py-20 text-center"><h2 className="text-xl font-semibold">Nothing saved yet</h2><p className="mt-2 text-ink-soft">Open a template and change something. It is saved {user ? 'to your account' : 'here'} automatically.</p><Button asChild className="mt-6"><Link to="/templates">Browse templates</Link></Button></div>
        )}
        {links !== null && links.size > 0 && (
          <div role="group" aria-label="Show" className="mb-6 flex flex-wrap gap-2">
            <Filter active={!filtered} onClick={() => setOnlyShared(false)}>All designs ({designs?.length ?? 0})</Filter>
            <Filter active={filtered} onClick={() => setOnlyShared(true)}><Link2 className="size-4" aria-hidden />Shared ({shared.length + elsewhere})</Filter>
          </div>
        )}
        {user && unknown && links === null && <p role="status" className="mb-6 text-sm text-ink-soft">We could not check which cards are shared. <button type="button" className="font-semibold text-rani underline underline-offset-2" onClick={() => void refreshLinks()}>Try again</button></p>}
        {filtered && elsewhere > 0 && <p className="mb-6 rounded-2xl bg-marigold-soft px-4 py-3 text-sm">{elsewhere === 1 ? 'One shared card is' : `${elsewhere} shared cards are`} stored only on another device. Open My Designs there to stop sharing {elsewhere === 1 ? 'it' : 'them'}.</p>}
        <ul className="grid gap-x-6 gap-y-10 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {(filtered ? shared : designs)?.map((d) => (
            <li key={d.id} className="relative">
              {links?.has(d.id) && <span className="pointer-events-none absolute top-3 left-3 z-10 inline-flex h-7 items-center gap-1.5 rounded-full bg-rani px-3 text-xs font-semibold text-white"><Link2 className="size-3.5" aria-hidden />Shared</span>}
              <Link to={`/editor?design=${d.id}`} aria-label={`Edit ${d.name}`} className="group relative block aspect-[5/6.4] rounded-card bg-mist transition-shadow hover:shadow-lift"><img src={d.thumbnail} alt="" className="absolute inset-0 m-auto max-h-[calc(100%-2.5rem)] max-w-[calc(100%-2.5rem)] rounded-md shadow-soft" /></Link>
              <div className="mt-3 flex items-start justify-between gap-2">
                <div className="min-w-0"><h2 className="truncate font-semibold">{d.name}</h2><p className="text-sm text-ink-soft">Edited {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(d.updatedAt)}</p>{user && <p className="text-sm text-ink-soft">{!d.ownerId ? 'Only in this browser' : pending.has(d.id) ? 'Waiting to be saved to your account' : 'In your account'}</p>}{links?.has(d.id) && links.get(d.id)!.updatedAt !== d.updatedAt && <button type="button" onClick={() => setSharing(d)} className="mt-1 inline-flex min-h-8 items-center gap-1.5 text-left text-sm font-semibold text-[#8a5200] hover:underline"><RefreshCw className="size-4 shrink-0" aria-hidden />Earlier version online. Update</button>}</div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`Actions for ${d.name}`}><Ellipsis /></Button></DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem asChild><Link to={`/editor?design=${d.id}`}><Pencil /> Edit</Link></DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setDownload({ document: d.document, name: d.name, templateId: d.templateId })}><Download /> Download</DropdownMenuItem>
                    {accountsEnabled && <DropdownMenuItem onSelect={() => setSharing(d)}><Link2 /> Share link</DropdownMenuItem>}
                    {user && !d.ownerId && <DropdownMenuItem onSelect={() => void claim([d.id])}><CloudUpload /> Add to my account</DropdownMenuItem>}
                    <DropdownMenuItem onSelect={() => setRenaming(d)}><Pencil /> Rename</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => void act(() => duplicateDesign(d.id), 'Design duplicated')}><Copy /> Duplicate</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => downloadBlob(new Blob([serializeDesign(d.name, d.templateId, d.document)], { type: 'application/json' }), `${slugify(d.name) || 'invitation'}.torancards.json`)}><FileDown /> Export design file</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => setDeleting(d)} className="text-red-700 [&_svg]:text-red-700"><Trash2 /> Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <Dialog open={renaming !== null} onOpenChange={(open) => { if (!open) setRenaming(null); }}>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Rename design</DialogTitle>
          {renaming && (
            <form className="mt-5" onSubmit={(e) => { e.preventDefault(); const value = String(new FormData(e.currentTarget).get('name')); setRenaming(null); void act(() => rename(renaming, value), 'Design renamed'); }}>
              <Label htmlFor="new-name">Name</Label><Input id="new-name" name="name" defaultValue={renaming.name} required maxLength={100} autoFocus />
              <div className="mt-6 flex justify-end gap-3"><DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose><Button type="submit">Rename</Button></div>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={deleting !== null} onOpenChange={(open) => { if (!open) setDeleting(null); }}>
        <DialogContent>
          <DialogTitle>Delete this design?</DialogTitle>
          <DialogDescription className="mt-2 text-base">“{deleting?.name}” will be deleted {deleting?.ownerId ? 'from your account and all your devices' : 'from this browser'}. It cannot be recovered.</DialogDescription>
          <div className="mt-6 flex justify-end gap-3"><DialogClose asChild><Button variant="ghost">Keep it</Button></DialogClose><Button className="bg-red-700 hover:bg-red-800" onClick={() => { const d = deleting; setDeleting(null); if (d) void act(() => deleteDesign(d.id), 'Design deleted'); }}>Delete design</Button></div>
        </DialogContent>
      </Dialog>
      {download && <Suspense><DownloadDialog target={download} onClose={() => setDownload(null)} /></Suspense>}
      {sharing && <Suspense><ShareDialog open onClose={() => { setSharing(null); void refreshLinks(); }} designId={sharing.id} templateId={sharing.templateId} document={sharing.document} name={sharing.name} save={stored} /></Suspense>}
    </>
  );
}

const Filter = ({ active, onClick, children }: { active: boolean; onClick(): void; children: ReactNode }) => (
  <button type="button" aria-pressed={active} onClick={onClick} className={cn('inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold', active ? 'border-ink bg-ink text-white' : 'hover:bg-mist')}>{children}</button>
);
