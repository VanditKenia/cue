import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import { Home } from './pages/Home';
import { Debug } from './pages/Debug';

// shortcut: two routes via pathname, no router dep; add react-router if routes grow.
const Page = window.location.pathname.startsWith('/debug') ? Debug : Home;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
);
