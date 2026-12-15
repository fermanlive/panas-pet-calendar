import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PawPrint, Mail, Lock, User, Eye, EyeOff, AlertCircle, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import GoogleAuthButton from '../components/GoogleAuthButton';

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
    const { error: err } = await signUp({ ...form, plan: initialPlan });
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

        <GoogleAuthButton
          label="Registrarse con Google"
          plan={initialPlan}
          onSuccess={() => navigate('/app')}
          onError={setError}
        />

        <p className="auth-footer-text">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="auth-link">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}
