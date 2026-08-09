import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'panas_auth_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const signUp = async ({ name, email, password }) => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 800)); // simula latencia
    const newUser = {
      id: Date.now().toString(36),
      name,
      email,
      plan: 'free',
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    setUser(newUser);
    setLoading(false);
    return { error: null };
  };

  const signIn = async ({ email, password }) => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    // Mock: cualquier email/pass válido entra
    if (!email || !password) {
      setLoading(false);
      return { error: 'Email y contraseña requeridos' };
    }
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (existing && existing.email === email) {
      setUser(existing);
      setLoading(false);
      return { error: null };
    }
    // Si no existe, crear sesión de prueba
    const mockUser = {
      id: Date.now().toString(36),
      name: email.split('@')[0],
      email,
      plan: 'free',
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockUser));
    setUser(mockUser);
    setLoading(false);
    return { error: null };
  };

  const signOut = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  const upgradePlan = (plan) => {
    const updated = { ...user, plan };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setUser(updated);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, upgradePlan }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
