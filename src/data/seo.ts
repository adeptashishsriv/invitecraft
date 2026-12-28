import { EFFECTS } from '@/features/effects/effects';
import { designImage, envelopeImage } from '@/features/effects/envelope';
import { categories, getCategory, getTemplate, isGreeting, queryTemplates, templates } from '@/services/templateService';
import type { Category, TemplateSummary } from '@/types';
import { categoryGuides } from './category-guides';
import { accountsEnabled, site } from './site';

export interface PageImage { path: string; width: number; height: number; alt: string }
export interface PageSeo { title: string; description: string; image: PageImage; index: boolean }

/** Lets search engines show large previews of the cards. */
export const robots = (seo: PageSeo) => (seo.index ? 'index, follow, max-image-preview:large' : 'noindex');

const COVER: PageImage = { path: 'images/og-cover.jpg', width: 1200, height: 630, alt: 'Two invitation cards made with Toran Cards' };

export const categoryHeading = (c: Category) => categoryGuides[c.id].heading ?? `${c.name} invitations`;
/** "Haldi invitation template", "Christmas card template" for a greeting card, or "Medical flyer template". */
export const templateLabel = (t: TemplateSummary) => {
  if (t.tags.includes('flyer')) return `${getCategory(t.category)?.subcategories?.find((s) => s.id === t.subcategory)?.name ?? categoryGuides[t.category].noun} flyer template`;
  return `${categoryGuides[t.category].noun} ${isGreeting(t) ? 'card' : 'invitation'} template`;
};

/** Previews are drawn with a long side of 1050 pixels. */
const cardImage = (t: TemplateSummary): PageImage => {
  const scale = 1050 / Math.max(t.width, t.height);
  return { path: `templates/${t.id}.webp`, width: Math.round(t.width * scale), height: Math.round(t.height * scale), alt: `${t.name}, ${templateLabel(t).toLowerCase()}` };
};

const page = (title: string, description: string, image = COVER, index = true): PageSeo => ({
  title: title.includes(site.name) ? title : `${title} | ${site.name}`, description, image, index,
});

const sharedPage = (path: string, alt: string) => page('You have a card', 'Tap to open it.', { path, width: 1200, height: 630, alt }, false);

const STATIC: Record<string, PageSeo> = {
  '/': page('Free Invitation Maker & Printable Cards | Toran Cards', 'Make beautiful invitations online for free. Pick a birthday, wedding, haldi or Christmas design, edit it in your browser, then print or share it.'),
  '/templates': page('Free Invitation Templates to Edit & Print', `Browse ${templates.length} original invitation templates for birthdays, weddings, Indian ceremonies and festivals. Edit online, then download a PDF or picture.`),
  '/categories': page('Invitation Cards by Occasion', 'Find invitations by occasion: birthdays, weddings, mehndi, sangeet, haldi, griha pravesh, baby showers, graduations and more.'),
  '/pricing': page('Pricing', 'Toran Cards is free during the preview. See what is included and which premium plans are planned.'),
  '/about': page('About us', 'Toran Cards makes beautiful invitations simple: original artwork, a real editor and print-ready files, all in your browser.'),
  '/contact': page('Contact us', 'Questions, ideas or a problem with a card? Get in touch with Toran Cards.'),
  '/faq': page('Frequently asked questions', 'Answers about printing, saving, sizes, Hindi text and privacy on Toran Cards.'),
  '/privacy': page('Privacy policy', accountsEnabled ? 'What Toran Cards stores with and without an account, and how to delete it.' : 'Your designs and photos stay on your device. Read how Toran Cards handles data.'),
  '/terms': page('Terms and conditions', 'The terms for using Toran Cards, its templates and your finished invitations.'),
  '/my-designs': page('My designs', 'Your saved invitations.', undefined, false),
  '/editor': page('Invitation editor', 'Customise an invitation: text, colours, photos, artwork and more.', undefined, false),
  // Chat apps show this text and picture with every link to a shared card.
  ...(accountsEnabled ? Object.fromEntries([
    ['/card', sharedPage(envelopeImage('none'), 'A sealed envelope')],
    ...EFFECTS.filter(({ id }) => id !== 'none').map(({ id }) => [`/card/${id}`, sharedPage(envelopeImage(id), 'A sealed envelope')]),
    ...templates.map((t) => [`/card/${t.id}`, sharedPage(designImage(t.id), 'A card with the words You have a card')]),
  ]) : {}),
};

export const normalizePath = (path: string) => path.replace(/\/+$/, '') || '/';

export function getSeo(rawPath: string): PageSeo {
  const path = normalizePath(rawPath);
  if (STATIC[path]) return STATIC[path];
  const [, section, id] = path.split('/');
  if (section === 'templates') {
    const t = getTemplate(id);
    if (t) return page(`${t.name}: ${templateLabel(t)}`, `${t.description} Edit the text, colours and artwork online, then download or print it.`, cardImage(t));
  }
  if (section === 'categories') {
    const c = getCategory(id);
    if (c) return page(categoryGuides[c.id].title, categoryGuides[c.id].meta, cardImage(queryTemplates({ category: c.id })[0]));
  }
  return page('Page not found', 'This page does not exist.', undefined, false);
}

/** Every address that gets its own HTML file at build time. */
export const allPaths = [
  ...Object.keys(STATIC),
  ...categories.map((c) => `/categories/${c.id}`),
  ...templates.map((t) => `/templates/${t.id}`),
];
