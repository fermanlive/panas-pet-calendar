import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import Dialog from './Dialog';
import { useAuth } from '../contexts/AuthContext';

const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';

let gsiLoadPromise = null;

function loadGoogleIdentityScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Sign-In solo está disponible en el navegador.'));
  }
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve(window.google);
  }
  if (gsiLoadPromise) return gsiLoadPromise;

  gsiLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GSI_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google), { once: true });
      existing.addEventListener('error', () => {
        gsiLoadPromise = null;
        reject(new Error('No se pudo cargar Google Identity Services.'));
      }, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google);
    script.onerror = () => {
      gsiLoadPromise = null;
      reject(new Error('No se pudo conectar con Google. Verifica tu conexión a internet.'));
    };
    document.head.appendChild(script);
  });

  return gsiLoadPromise;
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 32.6 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 20-8.9 20-20 0-1.3-.1-2.7-.4-4z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.6 26.8 36 24 36c-5.2 0-9.5-3.4-11.1-8l-6.5 5C9.7 39.6 16.3 44 24 44z" />
      <path fill="#1565C0" d="M43.6 20H24v8h11.3c-.8 2.3-2.3 4.2-4.2 5.6l6.2 5.2C41.1 35.7 44 30.3 44 24c0-1.3-.1-2.7-.4-4z" />
    </svg>
  );
}

/**
 * Reusable Google OAuth2 sign-in button using Google Identity Services.
 * Falls back to an interactive demo modal when VITE_GOOGLE_CLIENT_ID is not configured.
 */
export default function GoogleAuthButton({
  label = 'Continuar con Google',
  plan,
  onSuccess,
  onError,
}) {
  const { signInWithGoogle, loading } = useAuth();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoForm, setDemoForm] = useState({
    name: 'Usuario Google',
    email: 'panas.demo@gmail.com',
  });

  const clientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();

  const completeSignIn = async (profile) => {
    const { error } = await signInWithGoogle({ ...profile, plan });
    if (error) {
      onError?.(error);
      return;
    }
    onSuccess?.();
  };

  const handleGoogleClick = async () => {
    onError?.('');

    if (!clientId) {
      setDemoOpen(true);
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      onError?.('Necesitas conexión a internet para iniciar sesión con Google.');
      return;
    }

    setGoogleLoading(true);
    try {
      const google = await loadGoogleIdentityScript();
      const tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: async (tokenResponse) => {
          if (!tokenResponse || tokenResponse.error || !tokenResponse.access_token) {
            setGoogleLoading(false);
            onError?.('No se completó el acceso con Google.');
            return;
          }
          try {
            const res = await fetch(GOOGLE_USERINFO_URL, {
              headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
            });
            if (!res.ok) {
              throw new Error('Error al consultar el perfil de Google.');
            }
            const profile = await res.json();
            await completeSignIn({
              id: profile.sub,
              name: profile.name,
              email: profile.email,
              avatar: profile.picture,
            });
          } catch (err) {
            onError?.(err.message || 'No se pudo obtener tu perfil de Google.');
          } finally {
            setGoogleLoading(false);
          }
        },
        error_callback: (err) => {
          setGoogleLoading(false);
          if (err?.type === 'popup_closed') {
            onError?.('Cerraste la ventana de Google antes de completar el acceso.');
            return;
          }
          onError?.('No se pudo abrir la ventana de acceso con Google.');
        },
      });

      tokenClient.requestAccessToken({ prompt: 'select_account' });
    } catch (err) {
      setGoogleLoading(false);
      onError?.(err.message || 'No se pudo iniciar sesión con Google.');
    }
  };

  const handleDemoSubmit = async (e) => {
    e.preventDefault();
    setDemoOpen(false);
    await completeSignIn({
      id: `google-demo-${Date.now().toString(36)}`,
      name: demoForm.name.trim(),
      email: demoForm.email.trim(),
      avatar: null,
    });
  };

  return (
    <>
      <button
        type="button"
        className="btn btn-ghost w-full"
        style={{ justifyContent: 'center', gap: '0.75rem' }}
        onClick={handleGoogleClick}
        disabled={loading || googleLoading}
      >
        <GoogleLogo />
        {googleLoading ? 'Conectando con Google...' : label}
      </button>

      <Dialog
        open={demoOpen}
        onClose={() => setDemoOpen(false)}
        title="Acceso con Google (Modo Demo)"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div
            className="auth-error"
            style={{
              background: 'hsla(38, 95%, 50%, 0.12)',
              borderColor: 'hsla(38, 95%, 50%, 0.35)',
              color: 'var(--pets-600)',
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>
              <code>VITE_GOOGLE_CLIENT_ID</code> no está configurado. Puedes probar el flujo con una cuenta demo o configurar tu Client ID de Google Cloud.
            </span>
          </div>

          <form id="google-demo-form" onSubmit={handleDemoSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label" htmlFor="google-demo-name">Nombre en Google</label>
              <input
                id="google-demo-name"
                className="form-input"
                type="text"
                value={demoForm.name}
                onChange={(e) => setDemoForm((f) => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="google-demo-email">Correo de Google</label>
              <input
                id="google-demo-email"
                className="form-input"
                type="email"
                value={demoForm.email}
                onChange={(e) => setDemoForm((f) => ({ ...f, email: e.target.value }))}
                required
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.25rem' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setDemoOpen(false)}
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary-pets btn-sm">
                <GoogleLogo /> Entrar en modo demo
              </button>
            </div>
          </form>
        </div>
      </Dialog>
    </>
  );
}
