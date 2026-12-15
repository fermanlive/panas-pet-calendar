import { Link, useNavigate } from 'react-router-dom';
import { PawPrint, LogOut, Settings, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import PetsTracker from '../components/PetsTracker';

const PLAN_LABEL = { free: 'Gratis', pro: 'Pro', ai: 'IA' };
const PLAN_COLOR = { free: 'var(--text-muted)', pro: 'var(--pets-500)', ai: 'hsl(208,80%,50%)' };

export default function AppShell() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const handleSignOut = () => {
    signOut();
    navigate('/');
  };

  return (
    <div className="app-wrapper">
      {/* Header */}
      <header className="app-header" role="banner">
        <div className="app-header-inner">
          <Link to="/app" className="app-logo" aria-label="Panas — Inicio">
            <PawPrint size={22} style={{ color: 'var(--pets-500)' }} />
            <span style={{ color: 'var(--pets-500)', fontWeight: 800 }}>Panas</span>
          </Link>
          <span style={{
            fontSize: '0.78rem', fontWeight: 500, color: 'var(--text-muted)',
            paddingLeft: '0.75rem', borderLeft: '1px solid var(--border)',
          }}>
            Calendario para tu Mascota
          </span>

          {/* User menu */}
          <div style={{ marginLeft: 'auto', position: 'relative' }}>
            <button
              className="btn btn-ghost btn-sm"
              style={{ gap: '0.5rem' }}
              onClick={() => setMenuOpen(o => !o)}
            >
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'var(--pets-glow)',
                border: '2px solid var(--pets-400)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.8rem', fontWeight: 700, color: 'var(--pets-500)',
                overflow: 'hidden',
              }}>
                {user?.avatar && !avatarFailed ? (
                  <img
                    src={user.avatar}
                    alt={user?.name || 'Perfil'}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  user?.name?.[0]?.toUpperCase() || '?'
                )}
              </div>
              <span className="text-sm font-semibold" style={{ maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name || user?.email}
              </span>
              <span style={{
                fontSize: '0.7rem', fontWeight: 700,
                color: PLAN_COLOR[user?.plan],
                background: `${PLAN_COLOR[user?.plan]}18`,
                padding: '0.1rem 0.4rem', borderRadius: 'var(--radius-full)',
              }}>
                {PLAN_LABEL[user?.plan] || 'Free'}
              </span>
              <ChevronDown size={14} />
            </button>

            {menuOpen && (
              <>
                <div style={{ position: 'fixed', inset: 0, zIndex: 90 }} onClick={() => setMenuOpen(false)} />
                <div style={{
                  position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)', boxShadow: '0 8px 32px hsla(30,20%,20%,0.12)',
                  minWidth: 200, zIndex: 100, overflow: 'hidden',
                }}>
                  <div style={{ padding: '0.875rem 1rem', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{user?.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.email}</div>
                  </div>
                  <div style={{ padding: '0.4rem' }}>
                    <Link
                      to="/precios"
                      className="btn btn-ghost w-full"
                      style={{ justifyContent: 'flex-start', gap: '0.6rem', padding: '0.5rem 0.75rem' }}
                      onClick={() => setMenuOpen(false)}
                    >
                      <Settings size={15} /> Cambiar plan
                    </Link>
                    <button
                      className="btn btn-ghost w-full"
                      style={{ justifyContent: 'flex-start', gap: '0.6rem', padding: '0.5rem 0.75rem', color: 'var(--danger)' }}
                      onClick={handleSignOut}
                    >
                      <LogOut size={15} /> Cerrar sesión
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Plan upgrade banner */}
      {user?.plan === 'free' && (
        <div style={{
          background: 'linear-gradient(135deg, var(--pets-500), hsl(30,90%,52%))',
          color: 'white', textAlign: 'center', padding: '0.6rem 1rem',
          fontSize: '0.82rem', fontWeight: 600,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem',
        }}>
          <span>🚀 Estás en el plan gratuito — limitado a 1 mascota</span>
          <Link to="/precios" style={{
            color: 'white', fontWeight: 800, textDecoration: 'underline',
            background: 'hsla(0,0%,100%,0.20)', padding: '0.2rem 0.75rem',
            borderRadius: 'var(--radius-full)', fontSize: '0.78rem',
          }}>
            Mejorar a Pro →
          </Link>
        </div>
      )}

      {/* Main */}
      <main className="app-main" id="main-content" role="main">
        <PetsTracker />
      </main>

      {/* Footer */}
      <footer style={{
        textAlign: 'center', padding: '1.5rem',
        borderTop: '1px solid var(--glass-border)',
        color: 'var(--text-muted)', fontSize: '0.78rem',
      }}>
        Panas · Calendario para tu Mascota · Sincronizado en la nube con soporte offline PWA
      </footer>
    </div>
  );
}
