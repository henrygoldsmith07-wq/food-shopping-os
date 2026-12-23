'use client';

import { useEffect, useRef, useState } from 'react';
import { AppContent } from '../App.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import { AppProvider, useApp } from '../lib/store.jsx';
import { readShopRoute } from '../lib/shop-route.js';
import { readPointer } from '../lib/persistent-state.js';

function RootSession() {
  const app = useApp();
  const [initialRoute] = useState(() => {
    if (typeof window === 'undefined') return { tab: undefined, shopView: 'list', clean: false };
    return readShopRoute(window.location.search);
  });
  // `?demo=1&adopt=1` opens the sandbox at once, but when a canonical
  // IndexedDB record exists the adoption waits for the store to boot: the
  // synchronous first paint is an empty kitchen, and adopting against it
  // would replace a returning household's real plan, pantry, name and budget
  // with the demo's.
  const adoptPending = useRef(false);
  useEffect(() => {
    document.documentElement.dataset.forqReady = 'true';
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const announceOnlineState = () => {
      document.documentElement.dataset.forqOnline = navigator.onLine ? 'true' : 'false';
    };
    announceOnlineState();
    window.addEventListener('online', announceOnlineState);
    window.addEventListener('offline', announceOnlineState);
    // ?demo=1 opens the sandbox tour; ?demo=1&adopt=1 (linked from /demo)
    // skips the tour and starts the real kitchen from the example week —
    // adoption rebases the dinners onto this week and leaves demo receipts
    // behind, so a logged-out visitor lands on a real plan, not a sandbox.
    const params = new URLSearchParams(window.location.search);
    if (params.get('demo') === '1') {
      app.enterDemoMode();
      if (params.get('adopt') === '1') {
        if (readPointer()) adoptPending.current = true;
        else app.adoptDemoWeek();
      }
      window.history.replaceState({}, '', '/');
    }
    // Shortcut cleanup happens after demo boot, so a combined demo/shop link
    // cannot have its demo flag stripped before the sandbox is entered.
    if (initialRoute.clean) window.history.replaceState({}, '', window.location.pathname);
    return () => {
      delete document.documentElement.dataset.forqReady;
      delete document.documentElement.dataset.forqOnline;
      window.removeEventListener('online', announceOnlineState);
      window.removeEventListener('offline', announceOnlineState);
    };
  // `enterDemoMode`/`adoptDemoWeek` are stable callbacks; the whole `app`
  // object is not (a new identity each store update), so depending on it
  // would re-run boot setup — service-worker registration, online listeners,
  // demo-param handling — on every render.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app.enterDemoMode, app.adoptDemoWeek, initialRoute.clean]);

  useEffect(() => {
    if (!adoptPending.current || !app.booted) return;
    adoptPending.current = false;
    app.adoptDemoWeek();
  }, [app.booted, app.adoptDemoWeek]);

  return <AppContent initialTab={initialRoute.tab} initialShopView={initialRoute.shopView} />;
}

export default function ClientRoot() {
  return (
    <div className="client-root">
      <ErrorBoundary>
        <AppProvider><RootSession /></AppProvider>
      </ErrorBoundary>
    </div>
  );
}
