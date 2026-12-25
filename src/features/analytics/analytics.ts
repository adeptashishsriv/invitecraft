/* Google Analytics, loaded only after someone accepts it. Nothing is requested
   from Google before that, and rejecting later stops it and removes its cookies. */
import { create } from 'zustand';
import { getSeo, normalizePath } from '@/data/seo';
import { analyticsEnabled, site } from '@/data/site';

export type Choice = 'granted' | 'denied';

const KEY = 'invitecraft:analytics-consent';
const ASK_AGAIN_AFTER = 365 * 24 * 60 * 60 * 1000;
const COOKIE_SECONDS = 395 * 24 * 60 * 60; // 13 months

/** `choice` stays null until the browser has been read, so static pages carry no banner. */
export const useConsent = create<{ choice: Choice | null; open: boolean }>(() => ({ choice: null, open: false }));

function savedChoice(): Choice | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { choice?: unknown; at?: unknown } | null;
    if (typeof saved?.at !== 'number' || Date.now() - saved.at > ASK_AGAIN_AFTER) return null;
    return saved.choice === 'granted' || saved.choice === 'denied' ? saved.choice : null;
  } catch {
    return null;
  }
}

type GoogleWindow = Window & { dataLayer?: unknown[] } & Record<`ga-disable-${string}`, boolean>;
const google = () => window as unknown as GoogleWindow;

// Google's script only understands the `arguments` object, not an array.
function gtag(..._args: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  (google().dataLayer ??= []).push(arguments);
}

let loaded = false;
function load() {
  google()[`ga-disable-${site.analyticsId}`] = false;
  if (loaded) return;
  loaded = true;
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  gtag('js', new Date());
  gtag('config', site.analyticsId, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    // Cookies for this exact address only, so that they can be removed again.
    cookie_domain: 'none',
    cookie_expires: COOKIE_SECONDS,
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${site.analyticsId}`;
  document.head.append(script);
}

function stop() {
  google()[`ga-disable-${site.analyticsId}`] = true;
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim();
    if (/^_ga(_|$)/.test(name)) document.cookie = `${name}=; path=/; max-age=0`;
  }
}

function apply(choice: Choice | null) {
  if (choice === 'granted') load();
  else stop();
  useConsent.setState({ choice, open: choice === null });
}

export function choose(choice: Choice) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ choice, at: Date.now() }));
  } catch {
    // Storage is blocked: the choice lasts until the page is closed.
  }
  apply(choice);
}

export const openCookieSettings = () => useConsent.setState({ open: true });

/** Read the saved choice, and follow a change made in another tab. */
export function startAnalytics() {
  if (!analyticsEnabled) return;
  apply(savedChoice());
  const listener = (e: StorageEvent) => { if (e.key === KEY || e.key === null) apply(savedChoice()); };
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
}

/** The address without search words or design numbers. Campaign tags (utm_…) are kept. */
export function pageAddress(rawPath: string, search: string) {
  const url = new URL(import.meta.env.BASE_URL.replace(/\/$/, '') + normalizePath(rawPath), window.location.origin);
  for (const [key, value] of new URLSearchParams(search)) if (key.startsWith('utm_')) url.searchParams.set(key, value);
  return url.href;
}

export function trackPage(path: string) {
  if (!analyticsEnabled || useConsent.getState().choice !== 'granted') return;
  // Set for every later event too, so that none of them falls back to the full address.
  gtag('set', {
    page_location: pageAddress(path, window.location.search),
    page_title: getSeo(path).title,
    page_referrer: document.referrer.split(/[?#]/)[0],
  });
  gtag('event', 'page_view');
}
