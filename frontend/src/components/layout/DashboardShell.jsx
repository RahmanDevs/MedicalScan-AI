import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { scrollToAnchor, scrollToTopImmediate, useLenis } from '../../hooks/useLenis';
import { PageTransition } from '../motion/PageTransition';
import { ToastContainer } from '../ui/ToastContainer';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function DashboardShell() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();

  useLenis(true);

  useEffect(() => {
    if (location.hash) {
      const timer = window.setTimeout(() => {
        scrollToAnchor(location.hash);
      }, 90);
      return () => window.clearTimeout(timer);
    }

    scrollToTopImmediate();
    return undefined;
  }, [location.pathname, location.hash]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Topbar onToggleMobileNav={() => setMobileNavOpen((prev) => !prev)} />

      <div className="flex flex-1">
        <Sidebar
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
        />

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          <PageTransition transitionKey={location.pathname}>
            <Outlet />
          </PageTransition>
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}
