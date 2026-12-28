import { Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AccountDialog } from './components/account/AccountDialog';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { PageLoader } from './components/common/PageLoader';
import { SiteLayout } from './components/layout/SiteLayout';
import { TooltipProvider } from './components/ui/tooltip';
import { accountsEnabled } from './data/site';
import { startAnalytics, trackPage, useConsent } from './features/analytics/analytics';
import { useSeo } from './hooks/useSeo';
import { AboutPage } from './pages/About/AboutPage';
import { CategoriesPage } from './pages/Categories/CategoriesPage';
import { ContactPage } from './pages/Contact/ContactPage';
import { FaqPage } from './pages/Faq/FaqPage';
import { HomePage } from './pages/Home/HomePage';
import { PrivacyPage } from './pages/Legal/PrivacyPage';
import { TermsPage } from './pages/Legal/TermsPage';
import { MyDesignsPage } from './pages/MyDesigns/MyDesignsPage';
import { NotFoundPage } from './pages/NotFound/NotFoundPage';
import { PricingPage } from './pages/Pricing/PricingPage';
import { TemplateDetailsPage } from './pages/Templates/TemplateDetailsPage';
import { SharedCardPage } from './pages/Shared/SharedCardPage';
import { TemplatesPage } from './pages/Templates/TemplatesPage';
import { EFFECTS } from './features/effects/effects';
import { startAccount } from './store/accountStore';
import { lazyLoad } from './utils/lazyLoad';

// The editor brings in Fabric.js, so it loads only when someone opens it.
const EditorPage = lazyLoad(() => import('./pages/Editor/EditorPage'));

export function App() {
  useSeo();
  useEffect(() => startAccount(), []);
  useAnalytics();
  return (
    <TooltipProvider delayDuration={350}>
      <ErrorBoundary title="This page could not be loaded" message="Check your connection, then reload the page.">
        <Routes>
          <Route path="/editor" element={<Suspense fallback={<PageLoader label="Opening the editor" />}><EditorRoute /></Suspense>} />
          {accountsEnabled && <Route path="/card" element={<SharedCardPage />} />}
          {accountsEnabled && EFFECTS.map(({ id }) => id !== 'none' && <Route key={id} path={`/card/${id}`} element={<SharedCardPage opening={id} />} />)}
          <Route element={<SiteLayout />}>
            <Route index element={<HomePage />} />
            <Route path="/templates" element={<TemplatesPage />} />
            <Route path="/templates/:id" element={<TemplateDetailsPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/categories/:category" element={<TemplatesPage />} />
            <Route path="/my-designs" element={<MyDesignsPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </ErrorBoundary>
      {accountsEnabled && <AccountDialog />}
      <Toaster position="bottom-center" toastOptions={{ style: { fontFamily: 'var(--font-sans)', borderRadius: '1rem' } }} />
    </TooltipProvider>
  );
}

function useAnalytics() {
  const { pathname } = useLocation();
  const choice = useConsent((s) => s.choice);
  useEffect(() => startAnalytics(), []);
  useEffect(() => { if (choice === 'granted') trackPage(pathname); }, [pathname, choice]);
}

const EditorRoute = () => (import.meta.env.SSR ? <PageLoader label="Opening the editor" /> : <EditorPage />);
