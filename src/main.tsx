import './utils/introPrefill'; // first: takes personal details out of the address
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initSentry } from './utils/sentry';

// Initialize Sentry as early as possible
initSentry();

// The static <head> tags are for crawlers that don't run JS. The app renders its own
// through react-helmet-async, so drop the static ones to avoid duplicates.
document.head
  .querySelectorAll(
    'meta[name="description"], meta[name="robots"], meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"], link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]'
  )
  .forEach((tag) => tag.remove());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
