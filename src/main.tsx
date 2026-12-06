import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import { Home } from './pages/Home';

// shortcut: two routes via pathname, no router dep; add react-router if routes grow.
// The debug table is a separate chunk: the main app never downloads it.
const Debug = lazy(() => import('./pages/Debug').then((m) => ({ default: m.Debug })));
const isDebug = window.location.pathname.startsWith('/debug');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isDebug ? <Suspense fallback={null}><Debug /></Suspense> : <Home />}
  </StrictMode>,
);
