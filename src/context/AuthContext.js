import { createContext, useContext, useState } from 'react';
import { authService } from '../services/authService';
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const save = ({ user: u, token }) => { localStorage.setItem('user', JSON.stringify(u)); localStorage.setItem('token', token); setUser(u); return u; };
  const login = (c) => authService.login(c).then(save);
  const register = (d) => authService.register(d).then(save);
  const updateUser = (u) => { localStorage.setItem('user', JSON.stringify(u)); setUser(u); };
  const logout = () => { localStorage.clear(); setUser(null); };
  return <Ctx.Provider value={{ user, login, register, logout, updateUser }}>{children}</Ctx.Provider>;
}
