import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { App } from '@/App';
import { categoryGuides } from '@/data/category-guides';
import { dayOf, SEASONS, seasonOn } from '@/data/seasons';
import { allPaths, getSeo } from '@/data/seo';
import { categories, queryTemplates, templates } from '@/services/templateService';

const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

describe('seasons', () => {
  afterEach(() => { vi.useRealTimers(); });
  const on = (date: string) => { vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${date}T12:00:00`) }); };
  it('put the occasion of the day first', () => {
    const at = (day: string) => seasonOn(day)?.category ?? null;
    expect(['12-25', '12-26', '12-31', '01-01', '01-05', '01-06', '04-01'].map(at)).toEqual(['christmas', 'new-year', 'new-year', 'new-year', 'new-year', 'wedding', null]);
    expect(dayOf(new Date(2027, 0, 5))).toBe('01-05');
  });
  it('have enough designs to show', () => {
    for (const s of SEASONS) expect(queryTemplates({ category: s.category }).filter((t) => t.orientation === 'portrait').length, s.category).toBeGreaterThanOrEqual(4);
  });
  it('lead the home page and the category page, and step back afterwards', () => {
    on('2026-12-28');
    const home = open('/');
    expect(screen.getByRole('heading', { name: 'Ring in the New Year' })).toBeInTheDocument();
    const row = screen.getByRole('heading', { name: 'Popular categories' }).closest('section')!;
    expect(within(row).getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/categories/'))[0]).toHaveAttribute('href', '/categories/new-year');
    home.unmount();
    const list = open('/categories');
    expect(screen.getByRole('heading', { name: 'Ring in the New Year' })).toBeInTheDocument();
    list.unmount();
    on('2027-04-01');
    open('/');
    expect(screen.queryByText('In season now')).toBeNull();
  });
});

describe('pages', () => {
  it('shows the home page with its headline and calls to action', () => {
    open('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Create Beautiful Invitations for Every Occasion');
    expect(screen.getByRole('link', { name: 'Explore Templates' })).toHaveAttribute('href', '/templates');
    expect(screen.getByRole('link', { name: 'Create Invitation' })).toHaveAttribute('href', '/editor');
  });
  it('filters templates as you type', async () => {
    open('/templates');
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search templates' }), 'peacock filigree');
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Customize Peacock Reception' })).toHaveAttribute('href', '/editor?template=reception-001');
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search templates' }), 'xyz');
    expect(screen.getByText('No designs match those filters')).toBeInTheDocument();
  });
  it('filters corporate designs by industry', async () => {
    open('/categories/corporate');
    const all = screen.getAllByRole('article').length;
    await userEvent.click(screen.getByRole('button', { name: 'Medical' }));
    expect(screen.getByRole('button', { name: 'Medical' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link', { name: 'Preview Clinical Update' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Preview Clean Power Forum' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'All industries' }));
    expect(screen.getAllByRole('article')).toHaveLength(all);
  });
  it('offers no way to pay on the pricing page', () => {
    open('/pricing');
    expect(screen.getAllByText('Coming soon')).toHaveLength(2);
    expect(within(screen.getByRole('main')).queryByRole('button', { name: /buy|pay|purchase|subscribe/i })).toBeNull();
  });
  it('tells people that designs stay on this device', async () => {
    open('/my-designs');
    expect(screen.getByText(/do not sync to your other devices/)).toBeInTheDocument();
    expect(await screen.findByText('Nothing saved yet')).toBeInTheDocument();
  });
  it('shows no sign-in while accounts are not set up', () => {
    open('/');
    expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull();
  });
  it('has no cookie banner or settings while analytics is not set up', () => {
    open('/privacy');
    expect(screen.queryByRole('region', { name: 'Cookie choices' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Cookie settings' })).toBeNull();
    expect(screen.getByText(/runs no analytics/)).toBeInTheDocument();
  });
  it('handles unknown addresses', () => {
    open('/templates/nope');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('lost in the post');
  });
});

describe('seo', () => {
  it('gives every page its own title and description', () => {
    expect(allPaths).toContain(`/templates/${templates[0].id}`);
    const titles = allPaths.map((p) => getSeo(p).title);
    expect(new Set(titles).size).toBe(titles.length);
    for (const p of allPaths) expect(getSeo(p).description.length, p).toBeGreaterThan(20);
    expect(getSeo('/editor/').index).toBe(false);
  });
  it('has a guide for every category, short enough for search results', () => {
    expect(Object.keys(categoryGuides).sort()).toEqual(categories.map((c) => c.id).sort());
    for (const c of categories) {
      const seo = getSeo(`/categories/${c.id}`);
      expect(seo.title.length, c.id).toBeLessThanOrEqual(65);
      expect(seo.description.length, c.id).toBeLessThanOrEqual(160);
    }
  });
});
