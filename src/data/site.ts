/** Site-wide settings. Change these before you publish. */
export const site = {
  name: 'InviteCraft',
  /** Shown on the contact page. Set VITE_CONTACT_EMAIL when building. */
  contactEmail: (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) ?? '',
  /** Full address without a trailing slash, used in canonical links and the sitemap. */
  url: ((import.meta.env.VITE_SITE_URL as string | undefined) ?? '').replace(/\/$/, ''),
  legalUpdated: '24 December 2026',
};
