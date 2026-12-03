import { Suspense } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router";
import NavBar from "../components/layout/NavBar";
import Footer from "../components/layout/Footer";
import OfflineBanner from "../components/layout/OfflineBanner";
import ErrorBoundary from "../components/ui/ErrorBoundary";
import { LoadingState } from "../components/ui/StatePanel";

function PageFallback() {
  return (
    <div className="page">
      <LoadingState title="Loading page..." />
    </div>
  );
}

function RootLayout() {
  const { pathname } = useLocation();

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <NavBar />
      <OfflineBanner />
      <main id="main">
        <ErrorBoundary resetKey={pathname}>
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  );
}

export default RootLayout;
