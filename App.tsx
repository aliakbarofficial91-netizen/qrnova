import {useEffect} from 'react';
import {BrowserRouter, Route, Routes, useLocation} from 'react-router-dom';
import {Header} from './components/Header';
import {Footer} from './components/Footer';
import {OfflineIndicator} from './components/OfflineIndicator';
import {useTheme} from './hooks/useTheme';
import {HomePage} from './pages/HomePage';
import {BusinessServicesPage} from './pages/BusinessServicesPage';
import {GeneratorPage} from './pages/GeneratorPage';
import {ScannerPage} from './pages/ScannerPage';
import {BulkGeneratorPage} from './pages/BulkGeneratorPage';
import {ToolsPage} from './pages/ToolsPage';
import {BlogPage} from './pages/BlogPage';
import {BlogArticlePage} from './pages/BlogArticlePage';
import {AboutPage} from './pages/AboutPage';
import {ContactPage} from './pages/ContactPage';
import {PrivacyPolicyPage} from './pages/PrivacyPolicyPage';
import {TermsPage} from './pages/TermsPage';
import {DisclaimerPage} from './pages/DisclaimerPage';
import {FAQPage} from './pages/FAQPage';
import {NotFoundPage} from './pages/NotFoundPage';

function ScrollToTop() {
  const {pathname} = useLocation();
  useEffect(() => {
    window.scrollTo({top: 0, behavior: 'auto'});
  }, [pathname]);
  return null;
}

export default function App() {
  const {theme, toggleTheme} = useTheme();

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <Header theme={theme} onToggleTheme={toggleTheme} />
        <main id="main-content" className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/generator" element={<GeneratorPage />} />
            <Route path="/scanner" element={<ScannerPage />} />
            <Route path="/bulk" element={<BulkGeneratorPage />} />
            <Route path="/tools" element={<ToolsPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogArticlePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/business-services" element={<BusinessServicesPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/disclaimer" element={<DisclaimerPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
        <OfflineIndicator />
      </div>
    </BrowserRouter>
  );
}
