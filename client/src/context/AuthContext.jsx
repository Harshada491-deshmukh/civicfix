import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from '@/lib/api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(Boolean(getToken()));

  const logout = useCallback(() => { setToken(null); setUser(null); }, []);

  useEffect(() => {
    if (!getToken()) return;
    api.me().then((r) => setUser(r.user)).catch(logout).finally(() => setBooting(false));
  }, [logout]);

  useEffect(() => {
    window.addEventListener('civicfix:unauthorized', logout);
    return () => window.removeEventListener('civicfix:unauthorized', logout);
  }, [logout]);

  const value = useMemo(() => ({
    user, booting, logout,
    login: async (body) => { const r = await api.login(body); setToken(r.token); setUser(r.user); return r.user; },
    register: async (body) => { const r = await api.register(body); setToken(r.token); setUser(r.user); return r.user; },
  }), [user, booting, logout]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
