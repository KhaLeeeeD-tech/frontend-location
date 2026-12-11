import api, { USE_MOCK, wait } from './api';
import { db } from './mock';
export const reservationService = {
  list: () => (USE_MOCK ? wait([...db.reservations]) : api.get('/reservations').then((r) => r.data)),
  mine: (userId) => (USE_MOCK ? wait(db.reservations.filter((r) => r.userId === userId)) : api.get('/me/reservations').then((r) => r.data)),
  // Règle : pas de double réservation sur la même période (Laravel doit aussi la vérifier)
  create: (d) => {
    if (!USE_MOCK) return api.post('/reservations', d).then((x) => x.data);
    const clash = db.reservations.some((r) => r.vehicleId === d.vehicleId && r.status !== 'Annulée' && d.start < r.end && d.end > r.start);
    if (clash) return Promise.reject(new Error('Ce véhicule est déjà réservé sur cette période.'));
    const r = { ...d, id: Date.now(), status: 'En attente' };
    db.reservations.unshift(r);
    return wait(r);
  },
  setPayment: (id, paymentStatus, paymentRef) => {
    if (!USE_MOCK) return api.patch(`/reservations/${id}`, { paymentStatus, paymentRef });
    db.reservations = db.reservations.map((r) => (r.id === id ? { ...r, paymentStatus, paymentRef } : r));
    return wait(true);
  },
  setStatus: (id, status) => {
    if (!USE_MOCK) return api.patch(`/reservations/${id}`, { status });
    db.reservations = db.reservations.map((r) => (r.id === id ? { ...r, status } : r));
    const r = db.reservations.find((x) => x.id === id);
    const vs = status === 'Confirmée' ? 'Loué' : ['Terminée', 'Annulée'].includes(status) ? 'Disponible' : null; // statut véhicule automatique
    if (vs) db.vehicles = db.vehicles.map((v) => (v.id === r.vehicleId && v.status !== 'Maintenance' ? { ...v, status: vs } : v));
    return wait(true);
  },
};
