'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until we know who the visitor is

  // On every page load, ask the server who owns the saved token.
  useEffect(() => {
    if (!localStorage.getItem('token')) return setLoading(false);
    api('/auth/me')
      .then(setUser)
      .catch((e) => {
        if (e.status === 401 || e.status === 403) localStorage.removeItem('token');
      })
      .finally(() => setLoading(false));
  }, []);

  function login({ token, user }) {
    localStorage.setItem('token', token);
    setUser(user);
  }

  function logout() {
    localStorage.removeItem('token');
    // A full reload clears everything held in memory.
    window.location.assign('/');
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}
