/* Build-time only: schema.org data for search engines. See scripts/prerender.mjs. */
import { categories, getCategory, getTemplate, queryTemplates } from '@/services/templateService';
import { faqs } from './faq';
import { categoryHeading, getSeo, templateLabel } from './seo';
import { site } from './site';

const url = (path: string) => `${site.url}${path === '/' ? '/' : `${path}/`}`;
const file = (path: string) => `${site.url}/${path}`;
const breadcrumbs = (items: [name: string, path: string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(path) })),
});
const collection = (path: string, name: string, items: [name: string, path: string][]) => ({
  '@type': 'CollectionPage', name, description: getSeo(path).description, url: url(path), isPartOf: { '@id': `${url('/')}#website` },
  mainEntity: { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n, url: url(p) })) },
});

/** Everything a page can state about itself. Needs the full site address. */
export function structuredData(path: string): object | null {
  if (!site.url || !getSeo(path).index) return null;
  const [, section, id] = path.split('/');
  const graph: object[] = [];
  if (path === '/') {
    graph.push(
      { '@type': 'WebSite', '@id': `${url('/')}#website`, name: site.name, url: url('/'), description: getSeo('/').description, inLanguage: 'en', publisher: { '@id': `${url('/')}#organization` } },
      { '@type': 'Organization', '@id': `${url('/')}#organization`, name: site.name, url: url('/'), logo: file('icon-512.png') },
    );
  } else if (path === '/faq') {
    graph.push({ '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) });
  } else if (path === '/categories') {
    graph.push(collection(path, 'Invitation categories', categories.map((c) => [c.name, `/categories/${c.id}`])));
  } else if (path === '/templates') {
    graph.push(collection(path, 'Invitation templates', queryTemplates({}).map((t) => [t.name, `/templates/${t.id}`])));
  } else if (section === 'categories') {
    const c = getCategory(id)!;
    graph.push(
      breadcrumbs([['Categories', '/categories'], [c.name, path]]),
      collection(path, categoryHeading(c), queryTemplates({ category: c.id }).map((t) => [t.name, `/templates/${t.id}`])),
    );
  } else if (section === 'templates') {
    const t = getTemplate(id)!;
    graph.push(
      breadcrumbs([['Templates', '/templates'], [getCategory(t.category)!.name, `/categories/${t.category}`], [t.name, path]]),
      { '@type': 'CreativeWork', name: t.name, alternateName: templateLabel(t), description: t.description, url: url(path), image: file(`templates/${t.id}.webp`), keywords: t.tags.join(', '), creator: { '@type': 'Organization', name: site.name, url: url('/') } },
    );
  }
  return graph.length ? { '@context': 'https://schema.org', '@graph': graph } : null;
}
