import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PawPrint, Mail, Lock, User, Eye, EyeOff, AlertCircle, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function RegisterPage() {
  const { signUp, loading } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialPlan = params.get('plan') || 'free';

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const planLabel = { free: 'Gratis', pro: 'Pro · $2.000 COP/mes', ai: 'IA · $10.000 COP/mes' }[initialPlan];
  const planColor = { free: 'var(--text-muted)', pro: 'var(--pets-500)', ai: 'hsl(208,80%,50%)' }[initialPlan];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Las contraseñas no coinciden'); return; }
    if (form.password.length < 6) { setError('La contraseña debe tener al menos 6 caracteres'); return; }
    if (!terms) { setError('Debes aceptar los términos y condiciones'); return; }
    const { error: err } = await signUp(form);
    if (err) { setError(err); return; }
    navigate('/app');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-logo">
          <PawPrint size={28} style={{ color: 'var(--pets-500)' }} />
          <span style={{ color: 'var(--pets-500)', fontWeight: 800, fontSize: '1.4rem' }}>Panas</span>
        </Link>

        <h1 className="auth-title">Crea tu cuenta</h1>

        {/* Plan seleccionado */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
          background: `${planColor}14`, border: `1px solid ${planColor}33`,
          borderRadius: 'var(--radius-full)', padding: '0.3rem 0.875rem',
          fontSize: '0.8rem', fontWeight: 700, color: planColor,
          marginBottom: '0.5rem',
        }}>
          <Check size={13} /> Plan {planLabel}
        </div>

        {error && (
          <div className="auth-error">
            <AlertCircle size={15} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Nombre</label>
            <div className="input-icon-wrap">
              <User size={16} className="input-icon" />
              <input
                className="form-input input-with-icon"
                type="text"
                placeholder="Tu nombre"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                required
                autoFocus
              />
            </div>
          </div>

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
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <div className="input-icon-wrap">
                <Lock size={16} className="input-icon" />
                <input
                  className="form-input input-with-icon"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Mín. 6 caracteres"
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Confirmar</label>
              <div className="input-icon-wrap">
                <Lock size={16} className="input-icon" />
                <input
                  className="form-input input-with-icon"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Repite la contraseña"
                  value={form.confirm}
                  onChange={e => set('confirm', e.target.value)}
                  required
                />
                <button type="button" className="input-icon-right" onClick={() => setShowPass(s => !s)}>
                  {showPass ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
            </div>
          </div>

          <label className="auth-checkbox">
            <input type="checkbox" checked={terms} onChange={e => setTerms(e.target.checked)} />
            <span>Acepto los <a href="#" className="auth-link">términos y condiciones</a> y la <a href="#" className="auth-link">política de privacidad</a></span>
          </label>

          <button
            type="submit"
            className="btn btn-primary-pets w-full"
            style={{ padding: '0.75rem', fontSize: '0.95rem', justifyContent: 'center' }}
            disabled={loading}
          >
            {loading ? 'Creando cuenta...' : 'Crear cuenta'}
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
          Registrarse con Google
        </button>

        <p className="auth-footer-text">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="auth-link">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}
