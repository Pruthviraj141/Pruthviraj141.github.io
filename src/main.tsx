import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './styles/globals.css';
import { PortfolioPage } from './sections/PortfolioPage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PortfolioPage />
  </StrictMode>,
);

window.dispatchEvent(new CustomEvent('portfolio:loading', { detail: 'app' }));
