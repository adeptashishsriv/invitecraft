import { CloudCheck, FolderHeart, LoaderCircle, MonitorSmartphone, TriangleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { loadBackend } from '@/features/account/backend';
import { AccountError } from '@/features/account/types';
import { claimDesigns, listDesigns } from '@/services/storageService';
import { useAccountStore } from '@/store/accountStore';

/** Sign-in and account windows, mounted once for the whole site. */
export function AccountDialog() {
  const dialog = useAccountStore((s) => s.dialog);
  const open = useAccountStore((s) => s.open);
  return (
    <Dialog open={dialog !== 'closed'} onOpenChange={(next) => { if (!next) open('closed'); }}>
      <DialogContent className="sm:max-w-md">
        {dialog === 'sign-in' && <SignIn />}
        {dialog === 'claim' && <Claim />}
        {dialog === 'account' && <Account />}
      </DialogContent>
    </Dialog>
  );
}

const Problem = ({ text }: { text: string }) => (
  <p role="alert" className="mt-4 flex gap-2.5 rounded-2xl bg-marigold-soft px-4 py-3 text-sm"><TriangleAlert className="size-5 shrink-0 text-[#8a5200]" aria-hidden />{text}</p>
);
const message = (error: unknown) => (error instanceof AccountError ? error.message : 'Something went wrong. Please try again.');

function SignIn() {
  const signIn = useAccountStore((s) => s.signIn);
  const expired = useAccountStore((s) => s.expired);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  // Load Firebase before the click. Browsers block a window that opens late.
  useEffect(() => {
    let current = true;
    loadBackend().then(() => { if (current) setReady(true); }, (e: unknown) => { if (current) setProblem(message(e)); });
    return () => { current = false; };
  }, []);

  const go = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await signIn();
      toast.success('You are signed in');
    } catch (error) {
      if (!(error instanceof AccountError && error.code === 'cancelled')) setProblem(message(error));
      setBusy(false);
    }
  };
  return (
    <>
      <DialogTitle>{expired ? 'Please sign in again' : 'Keep your invitations with you'}</DialogTitle>
      <DialogDescription className="mt-2 text-base">
        {expired ? 'Your session has ended. Your designs are still here, and new changes go to your account once you are back.' : 'Sign up or sign in with Google. It is free, and there is no new password.'}
      </DialogDescription>
      {!expired && (
        <ul className="mt-5 grid gap-3">
          <li className="flex gap-3"><CloudCheck className="size-5.5 shrink-0 text-rani" aria-hidden /> Finished cards and drafts save to your account as you work.</li>
          <li className="flex gap-3"><MonitorSmartphone className="size-5.5 shrink-0 text-rani" aria-hidden /> Start on your laptop and carry on from your phone.</li>
        </ul>
      )}
      {problem && <Problem text={problem} />}
      <Button size="lg" className="mt-6 w-full" disabled={!ready || busy} onClick={() => void go()}>
        {(busy || (!ready && !problem)) && <LoaderCircle className="animate-spin" />}
        {busy ? 'Waiting for Google' : 'Continue with Google'}
      </Button>
      <p className="mt-4 text-sm leading-relaxed text-ink-soft">
        We store your name, email address and designs. By continuing you accept the <Link to="/terms" className="underline underline-offset-2 hover:text-rani" onClick={() => useAccountStore.getState().open('closed')}>terms</Link> and <Link to="/privacy" className="underline underline-offset-2 hover:text-rani" onClick={() => useAccountStore.getState().open('closed')}>privacy policy</Link>.
      </p>
    </>
  );
}

/** Never move designs without asking: this could be a shared computer. */
function Claim() {
  const user = useAccountStore((s) => s.user);
  const open = useAccountStore((s) => s.open);
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => { void listDesigns().then((all) => setIds(all.filter((d) => !d.ownerId).map((d) => d.id))); }, []);
  const many = ids.length !== 1;
  const add = async () => {
    if (user) await claimDesigns(ids, user.id);
    open('closed');
    toast.success(many ? `${ids.length} designs are moving to your account` : 'Your design is moving to your account');
  };
  return (
    <>
      <DialogTitle>Add what you already made?</DialogTitle>
      <DialogDescription className="mt-2 text-base">This browser holds {ids.length} {many ? 'designs' : 'design'} made before you signed in. Add {many ? 'them' : 'it'} to {user?.email || 'your account'}?</DialogDescription>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="ghost" onClick={() => open('closed')}>Keep in this browser</Button>
        <Button disabled={!ids.length} onClick={() => void add()}>Add to my account</Button>
      </div>
    </>
  );
}

function Account() {
  const { user, expired, open } = useAccountStore();
  const [step, setStep] = useState<'home' | 'unsaved' | 'delete'>('home');
  const [left, setLeft] = useState(0);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  if (!user) return <DialogTitle>Signed out</DialogTitle>;

  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    setProblem(null);
    try {
      await job();
    } catch (error) {
      if (!(error instanceof AccountError && error.code === 'cancelled')) setProblem(message(error));
    } finally {
      setBusy(false);
    }
  };
  const signOut = (force: boolean) => run(async () => {
    const unsaved = await useAccountStore.getState().signOut(force);
    if (unsaved) { setLeft(unsaved); setStep('unsaved'); } else toast.success('You are signed out');
  });

  if (step === 'unsaved') {
    return (
      <>
        <DialogTitle>Some work is not in your account yet</DialogTitle>
        <DialogDescription className="mt-2 text-base">{left} {left === 1 ? 'change' : 'changes'} could not be saved to your account. Signing out now removes {left === 1 ? 'it' : 'them'} for good.</DialogDescription>
        <div className="mt-6 flex flex-wrap justify-end gap-3"><Button variant="ghost" onClick={() => open('closed')}>Stay signed in</Button><Button className="bg-red-700 hover:bg-red-800" disabled={busy} onClick={() => void signOut(true)}>Sign out and lose changes</Button></div>
      </>
    );
  }
  if (step === 'delete') {
    return (
      <>
        <DialogTitle>Delete your account?</DialogTitle>
        <DialogDescription className="mt-2 text-base">Your account and every design in it will be deleted for good, here and on your other devices. Google will ask you to confirm that it is you.</DialogDescription>
        {problem && <Problem text={problem} />}
        <div className="mt-6 flex flex-wrap justify-end gap-3"><Button variant="ghost" onClick={() => setStep('home')}>Keep my account</Button><Button className="bg-red-700 hover:bg-red-800" disabled={busy} onClick={() => void run(async () => { await useAccountStore.getState().deleteAccount(); toast.success('Your account has been deleted'); })}>{busy ? 'Deleting' : 'Delete account'}</Button></div>
      </>
    );
  }
  return (
    <>
      <DialogTitle>Your account</DialogTitle>
      <DialogDescription className="mt-2 text-base"><span className="block font-semibold text-ink">{user.name}</span>{user.email}</DialogDescription>
      <SyncStatus className="mt-4" />
      {problem && <Problem text={problem} />}
      <div className="mt-6 grid gap-2.5">
        {expired && <Button onClick={() => open('sign-in')}>Sign in again</Button>}
        <Button asChild variant={expired ? 'secondary' : 'primary'}><Link to="/my-designs" onClick={() => open('closed')}><FolderHeart /> My designs</Link></Button>
        <Button variant="secondary" disabled={busy} onClick={() => void signOut(false)}>{busy ? 'Signing out' : 'Sign out'}</Button>
        <Button variant="danger" size="sm" className="mt-1" disabled={busy || expired} onClick={() => setStep('delete')}>Delete account</Button>
      </div>
    </>
  );
}

export function SyncStatus({ className }: { className?: string }) {
  const { sync, problem, pending, expired } = useAccountStore();
  const text = expired ? 'Your session has ended. Sign in again to save to your account.'
    : sync === 'offline' ? 'You are offline. Changes are kept here and will be saved to your account later.'
      : sync === 'error' ? problem ?? 'Your account could not be updated.'
        : sync === 'syncing' || pending.size ? 'Saving to your account'
          : 'Everything is saved to your account';
  return <p role="status" className={className}><span className="text-sm text-ink-soft">{text}</span></p>;
}
