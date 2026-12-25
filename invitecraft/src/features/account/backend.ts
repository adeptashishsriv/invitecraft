import type { AccountBackend } from './types';
import { AccountError } from './types';

let loading: Promise<AccountBackend> | undefined;

/** Firebase is only downloaded by people who sign in. */
export function loadBackend(): Promise<AccountBackend> {
  loading ??= import('./firebase').then(
    (m) => m.firebaseBackend,
    (error: unknown) => {
      loading = undefined;
      throw new AccountError('offline', 'Sign-in could not be loaded. Check your connection and try again.', { cause: error });
    },
  );
  return loading;
}

/** For tests. */
export const setBackend = (backend: AccountBackend) => { loading = Promise.resolve(backend); };
