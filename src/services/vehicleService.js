import api, { USE_MOCK, wait } from './api';
import { db } from './mock';
export const vehicleService = {
  list: () => (USE_MOCK ? wait([...db.vehicles]) : api.get('/vehicles').then((r) => r.data)),
  get: (id) => (USE_MOCK ? wait(db.vehicles.find((v) => v.id === +id)) : api.get(`/vehicles/${id}`).then((r) => r.data)),
  create: (d) => (USE_MOCK ? wait(db.vehicles.push({ ...d, id: Date.now() })) : api.post('/vehicles', d).then((r) => r.data)),
  update: (id, d) => (USE_MOCK ? wait((db.vehicles = db.vehicles.map((v) => (v.id === id ? { ...v, ...d } : v)))) : api.put(`/vehicles/${id}`, d).then((r) => r.data)),
  remove: (id) => (USE_MOCK ? wait((db.vehicles = db.vehicles.filter((v) => v.id !== id))) : api.delete(`/vehicles/${id}`)),
};
