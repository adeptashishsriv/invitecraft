import { Link } from 'react-router-dom';
import { LogoMark } from '@/components/common/Logo';
import { accountsEnabled, analyticsEnabled } from '@/data/site';
import { openCookieSettings } from '@/features/analytics/analytics';
import { useYear } from '@/hooks/useSeason';

const COLUMNS = [
  { title: 'Occasions', links: [['Birthday', '/categories/birthday'], ['Wedding', '/categories/wedding'], ['Baby shower', '/categories/baby-shower'], ['Housewarming', '/categories/housewarming'], ['Christmas', '/categories/christmas'], ['New Year', '/categories/new-year'], ['Corporate', '/categories/corporate'], ['All categories', '/categories']] },
  { title: 'Indian celebrations', links: [['Haldi', '/categories/haldi'], ['Mehndi', '/categories/mehndi'], ['Sangeet', '/categories/sangeet'], ['Griha Pravesh', '/categories/griha-pravesh'], ['Naming ceremony', '/categories/naming-ceremony']] },
  { title: 'Toran Cards', links: [['About us', '/about'], ['Pricing', '/pricing'], ['FAQ', '/faq'], ['Contact us', '/contact'], ['My designs', '/my-designs']] },
  { title: 'Legal', links: [['Privacy policy', '/privacy'], ['Terms and conditions', '/terms']] },
];

export function Footer() {
  const year = useYear();
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="wrap grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_repeat(4,1fr)]">
        <div>
          <div className="flex items-center gap-3"><LogoMark className="ring-1 ring-white/25 rounded-[0.6rem]" /><span className="font-display text-2xl">Toran Cards</span></div>
          <p className="mt-4 max-w-[34ch] leading-relaxed text-white/75">Original invitation designs you can edit in your browser, print at home or send in a message.</p>
        </div>
        {COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="font-semibold">{c.title}</h2>
            <ul className="mt-3">
              {c.links.map(([label, to]) => <li key={to}><Link to={to} className="inline-block py-1.5 text-white/75 hover:text-white hover:underline">{label}</Link></li>)}
              {c.title === 'Legal' && analyticsEnabled && <li><button type="button" onClick={openCookieSettings} className="py-1.5 text-white/75 hover:text-white hover:underline">Cookie settings</button></li>}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/15"><p className="wrap py-6 text-sm text-white/70">© {year} Toran Cards. {accountsEnabled ? 'Your designs are yours.' : 'Your designs stay on your device.'}</p></div>
    </footer>
  );
}
