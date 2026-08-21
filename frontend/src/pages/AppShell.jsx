import { Link, useNavigate } from 'react-router-dom';
import { PawPrint, LogOut, ChevronDown, Bell, Sparkles, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import PetsTracker from '../components/PetsTracker';

const PLAN_LABEL = { free: 'Gratis', pro: 'Pro ⭐', ai: 'IA 🤖' };
const PLAN_COLOR = { free: 'var(--text-muted)', pro: 'var(--pets-500)', ai: 'var(--info)' };

export default function AppShell() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleSignOut = () => {
    signOut();
    navigate('/');
  };

  return (
    <div className="app-wrapper">
      {/* Header */}
      <header className="app-header" role="banner">
        <div className="app-header-inner">
          <Link to="/app" className="app-logo" aria-label="Panas — Dashboard">
            <div className="app-logo-icon">
              <PawPrint size={20} />
            </div>
            <span>Panas<span style={{ color: 'var(--pets-500)' }}>.</span></span>
          </Link>

          <span style={{
            fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)',
            paddingLeft: '0.85rem', borderLeft: '1px solid var(--border)',
            display: 'none',
          }} className="desktop-tagline">
            Cuidado & Calendario de Mascotas
          </span>

          <style>{`
            @media (min-width: 640px) {
              .desktop-tagline { display: inline-block !important; }
            }
          `}</style>

          {/* Right actions */}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.75rem', position: 'relative' }}>
            
            {/* Notifications Button */}
            <div style={{ position: 'relative' }}>
              <button
                className="btn-icon"
                onClick={() => setNotifOpen(o => !o)}
                aria-label="Notificaciones"
                title="Notificaciones"
              >
                <Bell size={18} />
                <span style={{
                  position: 'absolute', top: 7, right: 7,
                  width: 8, height: 8, borderRadius: '50%',
                  background: 'var(--danger)', border: '2px solid white'
                }} />
              </button>

              {notifOpen && (
                <>
                  <div style={{ position: 'fixed', inset: 0, zIndex: 90 }} onClick={() => setNotifOpen(false)} />
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 10px)', right: 0,
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-xl)',
                    width: 320, zIndex: 100, overflow: 'hidden'
                  }}>
                    <div style={{ padding: '0.85rem 1rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Recordatorios</span>
                      <span className="badge badge-amber">1 nuevo</span>
                    </div>
                    <div style={{ padding: '0.85rem 1rem', display: 'flex', gap: '0.75rem', background: 'var(--bg-surface-soft)' }}>
                      <span style={{ fontSize: '1.2rem' }}>🐛</span>
                      <div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>Próxima dosis antipulgas</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Paris & Perla tienen dosis de Bravecto en 12 días</div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User Profile Menu */}
            <button
              className="btn btn-ghost btn-sm"
              style={{ gap: '0.6rem', padding: '0.35rem 0.75rem' }}
              onClick={() => setMenuOpen(o => !o)}
            >
              <div style={{
                width: 30, height: 30, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--pets-400), var(--pink-400))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.85rem', fontWeight: 800, color: 'white',
              }}>
                {user?.name?.[0]?.toUpperCase() || 'P'}
              </div>
              <span className="text-sm font-semibold" style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name || user?.email?.split('@')[0]}
              </span>
              <span style={{
                fontSize: '0.7rem', fontWeight: 800,
                color: PLAN_COLOR[user?.plan] || 'var(--text-muted)',
                background: `${PLAN_COLOR[user?.plan] || 'var(--text-muted)'}18`,
                padding: '0.15rem 0.5rem', borderRadius: 'var(--radius-full)',
              }}>
                {PLAN_LABEL[user?.plan] || 'Gratis'}
              </span>
              <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />
            </button>

            {menuOpen && (
              <>
                <div style={{ position: 'fixed', inset: 0, zIndex: 90 }} onClick={() => setMenuOpen(false)} />
                <div style={{
                  position: 'absolute', top: 'calc(100% + 10px)', right: 0,
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-xl)',
                  minWidth: 220, zIndex: 100, overflow: 'hidden',
                }}>
                  <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface-soft)' }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 800 }}>{user?.name || 'Mi Cuenta'}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.email}</div>
                  </div>
                  <div style={{ padding: '0.5rem' }}>
                    <Link
                      to="/precios"
                      className="btn btn-ghost w-full"
                      style={{ justifyContent: 'flex-start', gap: '0.75rem', padding: '0.55rem 0.85rem', border: 'none' }}
                      onClick={() => setMenuOpen(false)}
                    >
                      <Sparkles size={16} style={{ color: 'var(--pets-500)' }} /> Cambiar a Plan Pro
                    </Link>
                    <Link
                      to="/"
                      className="btn btn-ghost w-full"
                      style={{ justifyContent: 'flex-start', gap: '0.75rem', padding: '0.55rem 0.85rem', border: 'none' }}
                      onClick={() => setMenuOpen(false)}
                    >
                      <ExternalLink size={16} /> Ver Landing Page
                    </Link>
                    <div style={{ height: 1, background: 'var(--border)', margin: '0.35rem 0' }} />
                    <button
                      className="btn btn-ghost w-full"
                      style={{ justifyContent: 'flex-start', gap: '0.75rem', padding: '0.55rem 0.85rem', color: 'var(--danger)', border: 'none' }}
                      onClick={handleSignOut}
                    >
                      <LogOut size={16} /> Cerrar Sesión
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Plan upgrade notice banner if on free tier */}
      {user?.plan === 'free' && (
        <div style={{
          background: 'linear-gradient(90deg, var(--pets-600) 0%, var(--pets-500) 50%, var(--pink-600) 100%)',
          color: 'white', textAlign: 'center', padding: '0.65rem 1rem',
          fontSize: '0.85rem', fontWeight: 600,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem',
          boxShadow: 'var(--shadow-sm)',
        }}>
          <span>✨ <strong>Plan Gratuito:</strong> Lleva el registro ilimitado de tu mascota favorita.</span>
          <Link to="/precios" style={{
            color: 'var(--text-primary)', fontWeight: 800,
            background: 'white', padding: '0.25rem 0.85rem',
            borderRadius: 'var(--radius-full)', fontSize: '0.78rem',
            boxShadow: 'var(--shadow-xs)', textDecoration: 'none'
          }}>
            Subir a Pro ⭐
          </Link>
        </div>
      )}

      {/* Main Content */}
      <main className="app-main" id="main-content" role="main">
        <PetsTracker />
      </main>

      {/* Footer */}
      <footer style={{
        textAlign: 'center', padding: '2rem 1.5rem',
        borderTop: '1px solid var(--border)',
        color: 'var(--text-muted)', fontSize: '0.82rem',
        background: 'var(--bg-card)'
      }}>
        Panas Pet Calendar · Cuidado, salud y amor para tus compañeros peludos 🐾
      </footer>
    </div>
  );
}
