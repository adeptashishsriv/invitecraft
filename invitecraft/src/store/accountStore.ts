import { create } from 'zustand';
import { accountsEnabled } from '@/data/site';
import { loadBackend } from '@/features/account/backend';
import { currentUserId, getUser, setUser, watchUser, type AccountUser } from '@/features/account/session';
import { countPending, syncDesigns } from '@/features/account/sync';
import { AccountError } from '@/features/account/types';
import { DESIGNS_CHANGED, forgetAccount, isSynced, listDesigns, type DesignChange } from '@/services/storageService';
import { debounce } from '@/utils';

export type SyncState = 'idle' | 'syncing' | 'offline' | 'error';
type Dialog = 'closed' | 'sign-in' | 'claim' | 'account';

interface AccountState {
  user: AccountUser | null;
  /** The session ran out. Work goes on locally until the person signs in again. */
  expired: boolean;
  sync: SyncState;
  problem: string | null;
  /** Designs with changes that the account does not have yet. */
  pending: ReadonlySet<string>;
  dialog: Dialog;

  open(dialog: Dialog): void;
  signIn(): Promise<void>;
  /** Returns the number of unsaved changes instead of signing out, unless forced. */
  signOut(force?: boolean): Promise<number>;
  deleteAccount(): Promise<void>;
  syncNow(full?: boolean): Promise<void>;
}

const SIGNED_OUT = { user: null, expired: false, sync: 'idle', problem: null, pending: new Set<string>(), dialog: 'closed' } as const;

let fullSync: Promise<void> | undefined;

export const useAccountStore = create<AccountState>()((set, get) => {
  /** Leave nothing of this account behind on a shared computer. */
  const leave = async (id: string) => {
    await forgetAccount(id);
    setUser(null);
    set(SIGNED_OUT);
  };
  return {
    ...SIGNED_OUT,

    open: (dialog) => set({ dialog }),

    async signIn() {
      const user = await (await loadBackend()).signIn();
      setUser(user);
      set({ user, expired: false, problem: null });
      const unclaimed = (await listDesigns()).some((d) => !d.ownerId);
      set({ dialog: unclaimed ? 'claim' : 'closed' });
      void get().syncNow();
    },

    async signOut(force = false) {
      const { user } = get();
      if (!user) return 0;
      if (!force) {
        await get().syncNow(false);
        const left = await countPending(user.id);
        if (left) return left;
      }
      await (await loadBackend()).signOut();
      await leave(user.id);
      return 0;
    },

    async deleteAccount() {
      const { user } = get();
      if (!user) return;
      await (await loadBackend()).deleteAccount();
      await leave(user.id);
    },

    async syncNow(full = true) {
      const id = currentUserId();
      if (!id || get().expired) return;
      set({ sync: 'syncing' });
      try {
        const signedIn = await (await loadBackend()).restore();
        if (signedIn?.id !== id) throw new AccountError('signed-out', 'Please sign in again.');
        const problem = await syncDesigns(full);
        if (currentUserId() === id) set({ sync: problem ? 'error' : 'idle', problem });
      } catch (error) {
        if (currentUserId() !== id) return;
        const known = error instanceof AccountError ? error : null;
        if (known?.code === 'signed-out') set({ expired: true, sync: 'idle' });
        else set({ sync: known?.code === 'offline' ? 'offline' : 'error', problem: known?.message ?? 'Your account could not be updated.' });
      }
    },
  };
});

/** A full sync, shared by everyone who asks while it is running. */
export function syncEverything(): Promise<void> {
  fullSync ??= useAccountStore.getState().syncNow().finally(() => { fullSync = undefined; });
  return fullSync;
}

/** Start following the session. Returns a function that stops. */
export function startAccount(): () => void {
  if (!accountsEnabled) return () => undefined;
  const store = useAccountStore;
  const syncAll = () => void syncEverything();
  const sendLater = debounce(() => void store.getState().syncNow(false), 3000);
  let last = Date.now();

  const begin = () => {
    store.setState({ user: getUser(), expired: false, pending: new Set() });
    if (!getUser()) return;
    void listDesigns().then((all) => {
      store.setState({ pending: new Set(all.filter((d) => d.ownerId && !isSynced(d)).map((d) => d.id)) });
    }, () => undefined);
    syncAll();
  };
  const onChange = (e: Event) => {
    const { id, ownerId, synced } = (e as CustomEvent<DesignChange>).detail;
    if (!ownerId || ownerId !== store.getState().user?.id) return;
    const pending = new Set(store.getState().pending);
    if (synced) pending.delete(id);
    else pending.add(id);
    store.setState({ pending });
    if (!synced) sendLater();
  };
  // Look for work from other devices when someone comes back, but not constantly:
  // every look reads the whole list.
  const onReturn = () => {
    if (document.visibilityState !== 'visible' || Date.now() - last < 60_000) return;
    last = Date.now();
    syncAll();
  };
  // After a failure, try again quietly while there is something left to send.
  const retry = setInterval(() => {
    const { sync, pending } = store.getState();
    if (pending.size && (sync === 'offline' || sync === 'error') && navigator.onLine) void store.getState().syncNow(false);
  }, 60_000);
  const stopWatching = watchUser(begin);
  window.addEventListener(DESIGNS_CHANGED, onChange);
  window.addEventListener('online', syncAll);
  document.addEventListener('visibilitychange', onReturn);
  begin();
  return () => {
    sendLater.cancel();
    clearInterval(retry);
    stopWatching();
    window.removeEventListener(DESIGNS_CHANGED, onChange);
    window.removeEventListener('online', syncAll);
    document.removeEventListener('visibilitychange', onReturn);
  };
}
