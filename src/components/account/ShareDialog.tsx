import { Check, Copy, ExternalLink, EyeOff, LoaderCircle, RefreshCw, Send, ShieldCheck, TriangleAlert, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { findLink, putLink, removeLink, shareAddress } from '@/features/account/share';
import { AccountError, type SharedLink } from '@/features/account/types';
import { effectFor, isEffect, type Effect } from '@/features/effects/effects';
import { getDesign, getPreferences, setPreferences } from '@/services/storageService';
import { useAccountStore } from '@/store/accountStore';
import type { CardDocument } from '@/types';
import { EffectPicker } from './EffectPicker';

interface Props {
  open: boolean;
  onClose(): void;
  designId: string;
  templateId: string | null;
  document: CardDocument;
  name: string;
  /** Stores the latest changes, so that the link shows what is on screen. */
  save(): Promise<boolean>;
}

/** Makes, updates and stops the link of one design. */
export function ShareDialog({ open, onClose, ...design }: Props) {
  // Signing in happens in its own window. This one waits, then comes back.
  const signingIn = useAccountStore((s) => s.dialog !== 'closed');
  return (
    <Dialog open={open && !signingIn} onOpenChange={(next) => { if (!next && !signingIn) onClose(); }}>
      <DialogContent className="sm:max-w-lg"><Share {...design} /></DialogContent>
    </Dialog>
  );
}

const message = (error: unknown) => (error instanceof AccountError ? error.message : 'Something went wrong. Please try again.');

function Share({ designId, templateId, document, name, save }: Omit<Props, 'open' | 'onClose'>) {
  const user = useAccountStore((s) => s.user);
  const expired = useAccountStore((s) => s.expired);
  const openAccount = useAccountStore((s) => s.open);
  const userId = user && !expired ? user.id : null;
  /** Undefined until we know. */
  const [link, setLink] = useState<SharedLink | null | undefined>(undefined);
  const [changed, setChanged] = useState(false);
  const [loose, setLoose] = useState(false);
  const [busy, setBusy] = useState<'make' | 'stop' | null>(null);
  const [stopping, setStopping] = useState(false);
  const [copied, setCopied] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [effect, setEffect] = useState<Effect>(() => {
    const chosen = getPreferences().shareEffects?.[designId];
    return isEffect(chosen) ? chosen : effectFor(templateId);
  });
  const choose = (next: Effect) => {
    setEffect(next);
    setCopied(false);
    setPreferences({ shareEffects: { ...getPreferences().shareEffects, [designId]: next } });
  };

  useEffect(() => {
    if (!userId) return;
    let current = true;
    void (async () => {
      try {
        await save();
        const [found, saved] = await Promise.all([findLink(userId, designId), getDesign(designId)]);
        if (!current) return;
        setLink(found);
        setChanged(Boolean(found && saved && saved.updatedAt !== found.updatedAt));
        setLoose(Boolean(saved && !saved.ownerId));
      } catch (error) {
        if (current) setProblem(message(error));
      }
    })();
    return () => { current = false; };
  }, [userId, designId, save, attempt]);

  const run = async (kind: 'make' | 'stop', job: () => Promise<void>) => {
    setBusy(kind);
    setProblem(null);
    try {
      await job();
    } catch (error) {
      setProblem(message(error));
    } finally {
      setBusy(null);
    }
  };
  const make = (done: string) => run('make', async () => {
    if (!userId || !(await save())) return;
    setLink(await putLink(userId, designId));
    setChanged(false);
    toast.success(done);
  });
  const stop = () => run('stop', async () => {
    if (!userId) return;
    await removeLink(userId, designId);
    setLink(null);
    setStopping(false);
    toast.success('Sharing stopped. The link no longer works');
  });
  const address = link ? shareAddress(link.id, effect) : '';
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('Copying is blocked in this browser. Select the link and copy it.');
    }
  };
  const send = () => void navigator.share({ title: name, url: address }).catch(() => undefined);
  const warning = problem && <p role="alert" className="mt-4 flex gap-2.5 rounded-2xl bg-marigold-soft px-4 py-3 text-sm"><TriangleAlert className="size-5 shrink-0 text-[#8a5200]" aria-hidden />{problem}</p>;

  const picker = <EffectPicker value={effect} onChange={choose} document={document} sent={Boolean(link)} />;

  if (stopping && link) {
    return (
      <>
        <DialogTitle>Stop sharing this card?</DialogTitle>
        <DialogDescription className="mt-2 text-base">The link you sent stops working for everyone, and the online picture is deleted. If you share the card again, it gets a new link.</DialogDescription>
        {warning}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="ghost" disabled={busy !== null} onClick={() => setStopping(false)}>Keep sharing</Button>
          <Button className="bg-red-700 hover:bg-red-800" disabled={busy !== null} onClick={() => void stop()}>{busy === 'stop' ? 'Stopping' : 'Stop sharing'}</Button>
        </div>
      </>
    );
  }
  if (userId && link) {
    return (
      <>
        <DialogTitle>Your card has a link</DialogTitle>
        <DialogDescription className="mt-2 text-base">Anyone with this link can see the card. They do not need an account.</DialogDescription>
        <div className="mt-5">
          <Label htmlFor="share-link">Link</Label>
          <div className="flex gap-2.5">
            <Input id="share-link" readOnly value={address} className="h-11 min-w-0 flex-1" onFocus={(e) => e.target.select()} />
            <Button onClick={() => void copy()}>{copied ? <Check /> : <Copy />}{copied ? 'Copied' : 'Copy'}</Button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {'share' in navigator && <Button variant="secondary" onClick={send}><Send /> Send</Button>}
          <Button asChild variant="secondary"><a href={address} target="_blank" rel="noreferrer"><ExternalLink /> See what guests see</a></Button>
        </div>
        {picker}
        {changed && (
          <div className="mt-5 rounded-2xl bg-marigold-soft p-4 text-sm">
            <p>You changed this card after sharing it. The link still shows the earlier version.</p>
            <Button size="sm" className="mt-3" disabled={busy !== null} onClick={() => void make('The link now shows your latest card')}>{busy === 'make' ? <LoaderCircle className="animate-spin" /> : <RefreshCw />}{busy === 'make' ? 'Updating' : 'Update link'}</Button>
          </div>
        )}
        {warning}
        <div className="mt-5 border-t pt-4"><Button variant="danger" size="sm" className="-ml-3" disabled={busy !== null} onClick={() => { setProblem(null); setStopping(true); }}>Stop sharing</Button></div>
      </>
    );
  }
  return (
    <>
      <DialogTitle>Share your card with a link</DialogTitle>
      <DialogDescription className="mt-2 text-base">Your guests open the finished card in their browser. You can paste the link into any chat or email.</DialogDescription>
      <ul className="mt-5 grid gap-3">
        <li className="flex gap-3"><Users className="size-5.5 shrink-0 text-rani" aria-hidden /><span>A picture of the card is put online. Anyone with the link can see everything on it, including addresses and phone numbers.</span></li>
        <li className="flex gap-3"><ShieldCheck className="size-5.5 shrink-0 text-rani" aria-hidden /><span>The link is long and cannot be guessed, and we ask search engines not to list it.</span></li>
        <li className="flex gap-3"><EyeOff className="size-5.5 shrink-0 text-rani" aria-hidden /><span>You can stop sharing whenever you like.</span></li>
      </ul>
      {picker}
      {userId && loose && <p className="mt-4 text-sm text-ink-soft">This design is only in this browser so far. Creating a link also saves it to your account.</p>}
      {warning}
      {!userId ? (
        <>
          <Button size="lg" className="mt-6 w-full" onClick={() => openAccount('sign-in')}>Sign in to create a link</Button>
          <p className="mt-3 text-center text-sm text-ink-soft">It is free. Signing in lets you update or stop the link later.</p>
        </>
      ) : link === undefined && problem ? (
        <Button size="lg" className="mt-6 w-full" onClick={() => { setProblem(null); setAttempt((n) => n + 1); }}>Try again</Button>
      ) : (
        <Button size="lg" className="mt-6 w-full" disabled={link === undefined || busy !== null} onClick={() => void make('Your link is ready')}>
          {(link === undefined || busy) && <LoaderCircle className="animate-spin" />}
          {busy ? 'Creating your link' : link === undefined ? 'One moment' : 'Create link'}
        </Button>
      )}
    </>
  );
}
