import type { SavedDesign } from '@/types';
import type { AccountUser } from './session';

export type AccountErrorCode =
  | 'offline' // no answer
  | 'signed-out' // the session is no longer valid
  | 'conflict' // the account holds a version we have not seen
  | 'missing' // the account does not have this design
  | 'refused' // this design cannot be stored, others still can
  | 'cancelled' // the person closed the Google window
  | 'failed';

export class AccountError extends Error {
  constructor(readonly code: AccountErrorCode, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'AccountError';
  }
}

/** Everything the site needs from an account service. Firebase implements it. */
export interface AccountBackend {
  /** Resolves once a remembered session has been checked. */
  restore(): Promise<AccountUser | null>;
  /** Must be called straight from a click, because it opens a window. */
  signIn(): Promise<AccountUser>;
  signOut(): Promise<void>;
  /** Asks the person to confirm with Google, then deletes all designs and the account. */
  deleteAccount(): Promise<void>;

  list(): Promise<{ id: string; version: string }[]>;
  pull(id: string): Promise<SavedDesign>;
  /** Store a design. `base` is the version it replaces, if any. */
  push(design: SavedDesign, base: string | undefined): Promise<string>;
  remove(id: string, version: string): Promise<void>;
}
