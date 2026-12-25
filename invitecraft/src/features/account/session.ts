/* Who is signed in, remembered so that pages can show it at once. Firebase keeps
   the real credentials; this is only the name on the door. */
export interface AccountUser { id: string; email: string; name: string }

const KEY = 'invitecraft:account';
let user: AccountUser | null | undefined;

export function getUser(): AccountUser | null {
  if (user === undefined) {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as AccountUser | null;
      user = saved?.id ? saved : null;
    } catch {
      user = null;
    }
  }
  return user;
}

export function setUser(next: AccountUser | null) {
  user = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    // Storage is blocked: this lasts until the page is closed.
  }
}

export const currentUserId = () => getUser()?.id ?? null;

/** Call back when another tab signs in or out. */
export function watchUser(onChange: () => void) {
  const listener = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    user = undefined;
    onChange();
  };
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
}
