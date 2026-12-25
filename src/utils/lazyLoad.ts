import { lazy } from 'react';

const KEY = 'invitecraft:reloaded-at';
const PAUSE = 60_000;

/* Each deployment replaces the code files. A page that was opened before it asks
   for files that are gone, and reloading brings in the new version. Only once a
   minute, so that a file that really is missing cannot cause an endless loop. */
function reloadForNewVersion(error: unknown): Promise<never> {
  try {
    if (!navigator.onLine || Date.now() - Number(sessionStorage.getItem(KEY)) < PAUSE) throw error;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    throw error; // Shown by the nearest ErrorBoundary.
  }
  window.location.reload();
  return new Promise(() => undefined); // Keep the loading message until the page is replaced.
}

/** `lazy` for parts where reloading the page loses nothing. */
export const lazyLoad: typeof lazy = (load) => lazy(() => load().catch(reloadForNewVersion));
