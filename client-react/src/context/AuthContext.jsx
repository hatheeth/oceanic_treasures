import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api('/auth/me').then((d) => setUser(d.user)).catch(() => { }).finally(() => setLoading(false));
  }, []);
  const login = async (email, password) => { const d = await api('/auth/login', { method: 'POST', body: { email, password } }); setUser(d.user); return d.user; };
  const register = async (form) => { const d = await api('/auth/register', { method: 'POST', body: form }); setUser(d.user); return d.user; };
  const logout = async () => { await api('/auth/logout', { method: 'POST' }); setUser(null); };
  const updateProfile = async (updates) => {
    const data = await api('/auth/me', { method: 'PATCH', body: updates });
    setUser(data.user);
    return data.user;
  };
  return <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);