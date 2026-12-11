import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import { reservationService } from '../services/reservationService';
import { userService } from '../services/userService';
import { vehicleService } from '../services/vehicleService';
import { downloadContract } from '../utils/contract';
import Field from '../components/Field';
import Spinner from '../components/Spinner';

export const statusClass = { 'En attente': 'warning text-dark', 'Confirmée': 'success', 'Annulée': 'danger', 'Terminée': 'secondary' };
export default function Dashboard() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('res');
  const { data: res, loading, reload } = useFetch(() => reservationService.mine(user.id), [user.id]);
  const { data: cars } = useFetch(vehicleService.list);
  const [f, setF] = useState({ name: user.name, email: user.email, phone: user.phone || '', cin: user.cin || '', permis: user.permis || '' });
  const [err, setErr] = useState({});
  const [saved, setSaved] = useState(false);
  const car = (id) => (cars || []).find((c) => c.id === id);
  const save = async (e) => {
    e.preventDefault();
    const x = {};
    if (f.name.trim().length < 3) x.name = 'Nom requis';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Email invalide';
    setErr(x);
    if (Object.keys(x).length) return;
    updateUser({ ...user, ...(await userService.update(user.id, f)) }); setSaved(true);
  };
  const row = (r) => { const c = car(r.vehicleId); return (
    <tr key={r.id}><td>#{r.id}</td><td>{c ? `${c.brand} ${c.model}` : '—'}</td><td>{r.start} → {r.end}</td><td>{r.total} DH</td><td><span className={`badge bg-${statusClass[r.status]}`}>{r.status}</span></td>
      <td className="text-nowrap"><button className="btn btn-sm btn-outline-dark me-1" onClick={() => downloadContract(r, c)}>Contrat PDF</button>{['En attente', 'Confirmée'].includes(r.status) && <button className="btn btn-sm btn-outline-danger" onClick={() => reservationService.setStatus(r.id, 'Annulée').then(reload)}>Annuler</button>}</td></tr>); };
  const current = (res || []).filter((r) => ['En attente', 'Confirmée'].includes(r.status));
  const history = (res || []).filter((r) => !['En attente', 'Confirmée'].includes(r.status));
  const Table = ({ rows }) => rows.length ? <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Réf.</th><th>Véhicule</th><th>Période</th><th>Total</th><th>Statut</th><th /></tr></thead><tbody>{rows.map(row)}</tbody></table></div> : <p className="text-muted">Rien à afficher pour le moment.</p>;
  return (
    <div className="container py-5 mt-5">
      <div className="d-flex align-items-center gap-3 mb-4"><div className="avatar">{user.name[0]}</div><div><h1 className="display-font mb-0">Bonjour, {user.name.split(' ')[0]}</h1><small className="text-muted">{user.email}</small></div></div>
      <ul className="nav nav-pills mb-4 gap-2">{[['res', 'Mes réservations'], ['hist', 'Historique'], ['profile', 'Mon profil']].map(([k, l]) => <li key={k}><button className={`btn ${tab === k ? 'btn-gold' : 'btn-outline-dark'}`} onClick={() => setTab(k)}>{l}</button></li>)}</ul>
      <div className="book-card">
        {loading ? <Spinner /> : tab === 'res' ? <><Table rows={current} /><Link to="/vehicles" className="btn btn-gold">Nouvelle réservation</Link></> : tab === 'hist' ? <Table rows={history} /> : (
          <form onSubmit={save} noValidate style={{ maxWidth: 480 }}>
            <Field label="Nom complet" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={err.name} />
            <Field label="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={err.email} />
            <Field label="Téléphone" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
            <Field label="CIN" value={f.cin} onChange={(e) => setF({ ...f, cin: e.target.value })} />
            <Field label="N° de permis" value={f.permis} onChange={(e) => setF({ ...f, permis: e.target.value })} />
            {saved && <div className="text-success small mb-2">Informations enregistrées.</div>}
            <button className="btn btn-gold">Enregistrer les modifications</button>
          </form>)}
      </div>
    </div>
  );
}
