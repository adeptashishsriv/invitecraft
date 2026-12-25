import { Outlet } from 'react-router-dom';
import { CookieBanner } from '@/components/common/CookieBanner';
import { Footer } from './Footer';
import { Header } from './Header';

export const SiteLayout = () => (
  <div className="flex min-h-dvh flex-col">
    <a href="#main" className="sr-only z-[90] rounded-full bg-ink px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
    <CookieBanner />
    <Header />
    <main id="main" className="flex-1"><Outlet /></main>
    <Footer />
  </div>
);
