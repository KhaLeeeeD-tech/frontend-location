import api, { USE_MOCK, wait } from './api';
import { db } from './mock';
export const userService = {
  list: () => (USE_MOCK ? wait(db.users.filter((u) => u.role !== 'admin')) : api.get('/users').then((r) => r.data)),
  update: (id, d) => (USE_MOCK ? wait((db.users = db.users.map((u) => (u.id === id ? { ...u, ...d } : u)), d)) : api.put(`/users/${id}`, d).then((r) => r.data)),
  setBlocked: (id, blocked) => (USE_MOCK ? wait((db.users = db.users.map((u) => (u.id === id ? { ...u, blocked } : u)))) : api.patch(`/users/${id}`, { blocked })),
};
