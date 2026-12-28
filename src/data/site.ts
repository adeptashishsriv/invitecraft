const env = import.meta.env as Record<string, string | undefined>;

/** Site-wide settings. Change these before you publish. */
export const site = {
  name: 'Toran Cards',
  /** Shown on the contact page. Set VITE_CONTACT_EMAIL when building. */
  contactEmail: env.VITE_CONTACT_EMAIL ?? '',
  /** Full address without a trailing slash, used in canonical links and the sitemap. */
  url: (env.VITE_SITE_URL ?? '').replace(/^http:\/\/(?!localhost)/, 'https://').replace(/\/$/, ''),
  /** Accounts are optional. All three values are public. See docs/ACCOUNTS.md. */
  firebase: {
    apiKey: env.VITE_FIREBASE_API_KEY ?? '',
    projectId: env.VITE_FIREBASE_PROJECT_ID ?? '',
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || `${env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
  },
  /** Address of the share service, without a trailing slash. Optional: with it, chat apps show the card itself with a link. See docs/SHARE_LINKS.md. */
  shareUrl: (env.VITE_SHARE_URL ?? '').trim().replace(/\/+$/, ''),
  /** Google Analytics measurement ID, like G-ABC1234567. Public. Loads only after consent. */
  analyticsId: (env.VITE_GA_MEASUREMENT_ID ?? '').trim(),
  legalUpdated: '25 December 2026',
};

/** Without a Firebase project the site works as before and never mentions accounts. */
export const accountsEnabled = Boolean(site.firebase.apiKey && site.firebase.projectId);

/** Without a valid ID there is no analytics, no cookie banner and no mention of either. */
export const analyticsEnabled = /^G-[A-Z0-9]+$/.test(site.analyticsId);
