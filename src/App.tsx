import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AccountDialog } from './components/account/AccountDialog';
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
import { TemplatesPage } from './pages/Templates/TemplatesPage';
import { startAccount } from './store/accountStore';

// The editor brings in Fabric.js, so it loads only when someone opens it.
const EditorPage = lazy(() => import('./pages/Editor/EditorPage'));

export function App() {
  useSeo();
  useEffect(() => startAccount(), []);
  useAnalytics();
  return (
    <TooltipProvider delayDuration={350}>
      <Routes>
        <Route path="/editor" element={<Suspense fallback={<PageLoader label="Opening the editor" />}><EditorRoute /></Suspense>} />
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
