import { createContext, useContext, useState, useEffect } from 'react';
import { apiFetch, getAuthToken, setAuthToken } from '../lib/api';

const AuthContext = createContext(null);

const STORAGE_KEY = 'panas_auth_user';

function persistSession(user, token) {
  try {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted modes.
  }
  if (token !== undefined) {
    setAuthToken(token);
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  // Refresh user profile from Cloud Run API when online and a token is stored
  useEffect(() => {
    const token = getAuthToken();
    if (!token || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      return;
    }

    let cancelled = false;
    apiFetch('/api/auth/me')
      .then((res) => {
        if (!cancelled && res?.data?.user) {
          setUser(res.data.user);
          persistSession(res.data.user);
        }
      })
      .catch((err) => {
        if (!cancelled && (err.status === 401 || err.status === 403)) {
          persistSession(null, null);
          setUser(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const signUp = async ({ name, email, password, plan = 'free' }) => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: { name, email, password, plan },
      });
      const { user: nextUser, token } = res.data;
      persistSession(nextUser, token);
      setUser(nextUser);
      return { error: null };
    } catch (err) {
      return { error: err.message || 'No se pudo crear la cuenta' };
    } finally {
      setLoading(false);
    }
  };

  const signIn = async ({ email, password }) => {
    setLoading(true);
    try {
      if (!email || !password) {
        return { error: 'Email y contraseña requeridos' };
      }
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      const { user: nextUser, token } = res.data;
      persistSession(nextUser, token);
      setUser(nextUser);
      return { error: null };
    } catch (err) {
      return { error: err.message || 'No se pudo iniciar sesión' };
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async ({ accessToken, demoProfile, plan }) => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/google', {
        method: 'POST',
        body: {
          ...(accessToken ? { access_token: accessToken } : {}),
          ...(demoProfile ? { demo_profile: demoProfile } : {}),
          ...(plan ? { plan } : {}),
        },
      });
      const { user: nextUser, token } = res.data;
      persistSession(nextUser, token);
      setUser(nextUser);
      return { error: null };
    } catch (err) {
      return { error: err.message || 'No se pudo completar el acceso con Google' };
    } finally {
      setLoading(false);
    }
  };

  const signOut = () => {
    persistSession(null, null);
    setUser(null);
  };

  const upgradePlan = async (plan) => {
    const res = await apiFetch('/api/auth/upgrade-plan', {
      method: 'POST',
      body: { plan },
    });
    const nextUser = res?.data?.user || { ...user, plan };
    persistSession(nextUser);
    setUser(nextUser);
    return nextUser;
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signInWithGoogle, signOut, upgradePlan }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
