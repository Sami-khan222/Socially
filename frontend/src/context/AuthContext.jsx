import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  api.get('/auth/me')
    .then((r) => setUser(r.data.data.user))
    .catch(() => { localStorage.removeItem('token'); setUser(null); })
    .finally(() => setLoading(false));
}, []);

const login = useCallback(async (body) => {
  const r = await api.post('/auth/login', body);
  localStorage.setItem('token', r.data.data.token);
  setUser(r.data.data.user);
}, []);
const register = useCallback(async (body) => {
  const r = await api.post('/auth/register', body);
  localStorage.setItem('token', r.data.data.token);
  setUser(r.data.data.user);
}, []);
const logout = useCallback(async () => {
  try { await api.post('/auth/logout'); } finally { localStorage.removeItem('token'); setUser(null); }
}, []);
  return <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
