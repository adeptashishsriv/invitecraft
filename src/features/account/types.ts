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

/** The link of a shared design, and the version of the design that it shows. */
export interface SharedLink { id: string; updatedAt: number }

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
  /** Also ends the design's link. */
  remove(id: string, version: string): Promise<void>;

  /** The links of all shared designs, by design id. */
  listLinks(): Promise<Map<string, SharedLink>>;
  findLink(designId: string): Promise<SharedLink | null>;
  /** Put pictures of a design online, one for each page, and one for chat apps. Keeps the link it already has. */
  putLink(designId: string, pages: Uint8Array[], updatedAt: number, preview?: Uint8Array | null): Promise<SharedLink>;
  /** Record that the pictures still match the design, after a change that does not show on the card. */
  confirmLink(designId: string, updatedAt: number): Promise<void>;
  removeLink(designId: string): Promise<void>;
}
