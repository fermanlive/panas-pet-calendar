import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PawPrint, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const { signIn, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const { error: err } = await signIn(form);
    if (err) { setError(err); return; }
    navigate('/app');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Logo */}
        <Link to="/" className="auth-logo">
          <PawPrint size={28} style={{ color: 'var(--pets-500)' }} />
          <span style={{ color: 'var(--pets-500)', fontWeight: 800, fontSize: '1.4rem' }}>Panas</span>
        </Link>

        <h1 className="auth-title">Bienvenido de nuevo</h1>
        <p className="auth-subtitle">Ingresa a tu cuenta para continuar</p>

        {error && (
          <div className="auth-error">
            <AlertCircle size={15} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Correo electrónico</label>
            <div className="input-icon-wrap">
              <Mail size={16} className="input-icon" />
              <input
                className="form-input input-with-icon"
                type="email"
                placeholder="tuemail@ejemplo.com"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                required
                autoFocus
              />
            </div>
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label">Contraseña</label>
              <button type="button" className="auth-link" style={{ fontSize: '0.78rem' }}>
                ¿Olvidaste tu contraseña?
              </button>
            </div>
            <div className="input-icon-wrap">
              <Lock size={16} className="input-icon" />
              <input
                className="form-input input-with-icon"
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={e => set('password', e.target.value)}
                required
              />
              <button
                type="button"
                className="input-icon-right"
                onClick={() => setShowPass(s => !s)}
                aria-label="Mostrar contraseña"
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary-pets w-full"
            style={{ padding: '0.75rem', fontSize: '0.95rem', justifyContent: 'center' }}
            disabled={loading}
          >
            {loading ? 'Ingresando...' : 'Iniciar sesión'}
          </button>
        </form>

        <div className="auth-divider"><span>o continúa con</span></div>

        <button className="btn btn-ghost w-full" style={{ justifyContent: 'center', gap: '0.75rem' }}>
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 32.6 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 20-8.9 20-20 0-1.3-.1-2.7-.4-4z"/>
            <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/>
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.6 26.8 36 24 36c-5.2 0-9.5-3.4-11.1-8l-6.5 5C9.7 39.6 16.3 44 24 44z"/>
            <path fill="#1565C0" d="M43.6 20H24v8h11.3c-.8 2.3-2.3 4.2-4.2 5.6l6.2 5.2C41.1 35.7 44 30.3 44 24c0-1.3-.1-2.7-.4-4z"/>
          </svg>
          Continuar con Google
        </button>

        <p className="auth-footer-text">
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="auth-link">Regístrate gratis</Link>
        </p>
      </div>
    </div>
  );
}
