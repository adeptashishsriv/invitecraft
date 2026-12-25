import { categories, getCategory, getTemplate, templates, templatesIn } from '@/services/templateService';
import { accountsEnabled, site } from './site';

export interface PageSeo { title: string; description: string; image: string; index: boolean }

const page = (title: string, description: string, image = 'images/og-cover.jpg', index = true): PageSeo => ({
  title: title.includes(site.name) ? title : `${title} | ${site.name}`, description, image, index,
});

const STATIC: Record<string, PageSeo> = {
  '/': page('Toran Cards: free invitation cards to customise, print and share', 'Choose an invitation for a birthday, wedding, haldi, housewarming or any occasion. Edit it in your browser and download a print-ready card, free.'),
  '/templates': page('Invitation templates', `Browse ${templates.length} original, fully editable invitation templates for birthdays, weddings, Indian ceremonies and more.`),
  '/categories': page('Invitation categories', 'Find invitations by occasion: birthdays, weddings, mehndi, sangeet, haldi, griha pravesh, baby showers, graduations and more.'),
  '/pricing': page('Pricing', 'Toran Cards is free during the preview. See what is included and which premium plans are planned.'),
  '/about': page('About us', 'Toran Cards makes beautiful invitations simple: original artwork, a real editor and print-ready files, all in your browser.'),
  '/contact': page('Contact us', 'Questions, ideas or a problem with a card? Get in touch with Toran Cards.'),
  '/faq': page('Frequently asked questions', 'Answers about printing, saving, sizes, Hindi text and privacy on Toran Cards.'),
  '/privacy': page('Privacy policy', accountsEnabled ? 'What Toran Cards stores with and without an account, and how to delete it.' : 'Your designs and photos stay on your device. Read how Toran Cards handles data.'),
  '/terms': page('Terms and conditions', 'The terms for using Toran Cards, its templates and your finished invitations.'),
  '/my-designs': page('My designs', 'Your saved invitations.', undefined, false),
  '/editor': page('Invitation editor', 'Customise an invitation: text, colours, photos, artwork and more.', undefined, false),
};

export const normalizePath = (path: string) => path.replace(/\/+$/, '') || '/';

export function getSeo(rawPath: string): PageSeo {
  const path = normalizePath(rawPath);
  if (STATIC[path]) return STATIC[path];
  const [, section, id] = path.split('/');
  if (section === 'templates') {
    const t = getTemplate(id);
    if (t) return page(`${t.name}, ${getCategory(t.category)?.name.toLowerCase()} invitation template`, `${t.description} Edit the text, colours and artwork online, then download or print it.`, `templates/${t.id}.webp`);
  }
  if (section === 'categories') {
    const c = getCategory(id);
    if (c) return page(`${c.name} invitation templates`, `${c.description} ${templatesIn(c.id).length} editable ${c.name.toLowerCase()} invitations to customise, print and share.`);
  }
  return page('Page not found', 'This page does not exist.', undefined, false);
}

/** Every address that gets its own HTML file at build time. */
export const allPaths = [
  ...Object.keys(STATIC),
  ...categories.map((c) => `/categories/${c.id}`),
  ...templates.map((t) => `/templates/${t.id}`),
];
