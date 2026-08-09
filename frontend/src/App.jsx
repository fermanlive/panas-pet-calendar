import { useState } from 'react';
import { PawPrint } from 'lucide-react';
import PetsTracker from './components/PetsTracker';
import './index.css';

export default function App() {
  return (
    <div className="app-wrapper">
      {/* ── Header ── */}
      <header className="app-header" role="banner">
        <div className="app-header-inner">
          <a href="#" className="app-logo" aria-label="Panas — Inicio">
            <PawPrint size={22} style={{ color: 'var(--pets-500)' }} />
            <span style={{ color: 'var(--pets-500)', fontWeight: 800 }}>Panas</span>
          </a>
          <span style={{
            fontSize: '0.78rem',
            fontWeight: 500,
            color: 'var(--text-muted)',
            paddingLeft: '0.75rem',
            borderLeft: '1px solid var(--border)',
          }}>
            Calendario para tu Mascota
          </span>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="app-main" id="main-content" role="main">
        <PetsTracker />
      </main>

      {/* ── Footer ── */}
      <footer style={{
        textAlign: 'center',
        padding: '1.5rem',
        borderTop: '1px solid var(--glass-border)',
        color: 'var(--text-muted)',
        fontSize: '0.78rem',
      }}>
        Panas · Calendario para tu Mascota · Todos los datos se guardan en tu navegador
      </footer>
    </div>
  );
}
