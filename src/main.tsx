import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import site from '@site';
import App from './App';
import './styles.css';

const root = document.documentElement;
root.dataset.site = site.key;
const c = site.colors;
const vars: Record<string, string> = {
  '--bg': c.bg,
  '--surface': c.surface,
  '--fg': c.fg,
  '--muted': c.muted,
  '--line': c.line,
  '--accent': c.accent,
  '--accent-soft': c.accentSoft,
  '--key': c.key,
  '--key-soft': c.keySoft,
  '--warn': c.warn,
  '--warn-soft': c.warnSoft,
  '--on-accent': c.onAccent,
  '--f-display': site.fonts.display,
  '--f-body': site.fonts.body,
  '--f-mono': site.fonts.mono
};
Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
