import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PawPrint, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import GoogleAuthButton from '../components/GoogleAuthButton';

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

        <GoogleAuthButton
          label="Continuar con Google"
          onSuccess={() => navigate('/app')}
          onError={setError}
        />

        <p className="auth-footer-text">
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="auth-link">Regístrate gratis</Link>
        </p>
      </div>
    </div>
  );
}
