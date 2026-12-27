import { lazy, Suspense, useEffect, useRef, useSyncExternalStore } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { scrollBehavior } from './lib/navigation-state';
import { currentTheme, subscribe, type ThemeName } from './lib/theme';

// Prerender/hydration snapshot: the FX layer never renders server-side.
const getServerTheme = (): ThemeName => 'light';
import Navbar from './components/Navbar';

// Haunted Mode's atmosphere layer is its own lazy chunk: it only downloads
// while the halloween theme is active, so the normal site pays nothing.
const HalloweenFX = lazy(() => import('./components/HalloweenFX'));
import Home from './pages/Home';
import Work from './pages/Work';
import CaseStudy from './pages/CaseStudy';
import AppDevelopment from './pages/AppDevelopment';
import FresnoWebDesign from './pages/FresnoWebDesign';
import WorkflowAutomation from './pages/WorkflowAutomation';
import AiChatbot from './pages/AiChatbot';
import WebsiteFixes from './pages/WebsiteFixes';
import About from './pages/About';
import ThankYou from './pages/ThankYou';
import NotFound from './pages/NotFound';
import { initAnalytics, trackPageview } from './lib/analytics';

function AppShell() {
  const location = useLocation();

  // 'light' during prerender/hydration, then tracks the live theme.
  const theme = useSyncExternalStore(subscribe, currentTheme, getServerTheme);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    trackPageview(location.pathname + location.search);
  }, [location.pathname, location.search]);

  const isFirstRoute = useRef(true);
  useEffect(() => {
    const isFirst = isFirstRoute.current;
    isFirstRoute.current = false;

    if (location.hash) {
      window.setTimeout(() => {
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: scrollBehavior() });
      }, 0);
      return;
    }

    // On the first render the browser owns the scroll position: the top on a
    // fresh visit, the restored spot on reload, or wherever the visitor has
    // already scrolled the prerendered page. Only route changes reset it.
    if (isFirst) return;

    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  }, [location.pathname, location.hash]);

  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: scrollBehavior() });
    }
  }

  return (
    <div className="relative">
      <Navbar />

      <main className="relative z-10">
        <Outlet context={{ scrollToSection }} />
      </main>

      {theme === 'halloween' && (
        <Suspense fallback={null}>
          <HalloweenFX />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Home />} />
        <Route path="/work" element={<Work />} />
        <Route path="/work/:slug" element={<CaseStudy />} />
        <Route path="/app-development" element={<AppDevelopment />} />
        <Route path="/fresno-web-design" element={<FresnoWebDesign />} />
        <Route path="/workflow-automation" element={<WorkflowAutomation />} />
        <Route path="/ai-chatbot" element={<AiChatbot />} />
        <Route path="/website-fixes" element={<WebsiteFixes />} />
        <Route path="/about" element={<About />} />
        <Route path="/thank-you" element={<ThankYou />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
