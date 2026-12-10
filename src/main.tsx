import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/globals.css';
import { DiagnosticShell } from './layout/DiagnosticShell';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DiagnosticShell />
  </StrictMode>,
);
