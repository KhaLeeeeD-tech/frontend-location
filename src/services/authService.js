import api, { USE_MOCK, wait } from './api';
import { db } from './mock';
// Laravel doit renvoyer { user, token }
export const authService = {
  login: (creds) => {
    if (!USE_MOCK) return api.post('/login', creds).then((r) => r.data);
    const user = db.users.find((u) => u.email === creds.email) || db.users[0];
    return wait({ user: creds.email.startsWith('admin') ? db.users[2] : user, token: 'mock-token' });
  },
  // Inscription avec fichiers PDF : envoyée en multipart/form-data (champs : prenom, nom, email, phone, cin, permis, password, cinFile, permisFile)
  register: (d) => {
    if (!USE_MOCK) {
      const fd = new FormData();
      Object.entries(d).forEach(([k, v]) => v !== null && fd.append(k, v));
      return api.post('/register', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data);
    }
    const user = { id: Date.now(), name: `${d.prenom} ${d.nom}`, prenom: d.prenom, nom: d.nom, email: d.email, phone: d.phone, cin: d.cin, permis: d.permis, cinFile: d.cinFile?.name, permisFile: d.permisFile?.name, role: 'client', blocked: false };
    db.users.push(user);
    return wait({ user, token: 'mock-token' });
  },
};
