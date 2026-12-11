import { useState } from 'react';
import { Banknote, CalendarCheck, Users, Gauge, Plus, Pencil, Trash2, FileDown, Ban, Check } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { vehicleService } from '../../services/vehicleService';
import { reservationService } from '../../services/reservationService';
import { userService } from '../../services/userService';
import { categoryService } from '../../services/categoryService';
import { downloadContract } from '../../utils/contract';
import { statusClass } from '../Dashboard';
import CarImage from '../../components/CarImage';
import Field from '../../components/Field';
import Spinner from '../../components/Spinner';

const Head = ({ t, children }) => <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2"><h1 className="display-font h2 mb-0">{t}</h1>{children}</div>;
const vClass = { Disponible: 'success', Loué: 'warning text-dark', Maintenance: 'secondary' };
const MN = { '07': 'Juil', '08': 'Août', '09': 'Sept', '10': 'Oct', '11': 'Nov', '12': 'Déc' };

export function Overview() {
  const { data: cars } = useFetch(vehicleService.list);
  const { data: res } = useFetch(reservationService.list);
  const { data: cus } = useFetch(userService.list);
  if (!cars || !res || !cus) return <Spinner />;
  const ok = res.filter((r) => r.status !== 'Annulée');
  const revenue = ok.reduce((s, r) => s + r.total, 0);
  const occ = Math.round((cars.filter((c) => c.status === 'Loué').length / cars.length) * 100);
  const months = Object.keys(MN).map((m) => [MN[m], ok.filter((r) => r.start.slice(5, 7) === m).reduce((s, r) => s + r.total, 0)]);
  const max = Math.max(...months.map((m) => m[1]), 1);
  const cnt = {}; ok.forEach((r) => { cnt[r.vehicleId] = (cnt[r.vehicleId] || 0) + 1; });
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => [cars.find((c) => c.id === +id), n]).filter((x) => x[0]);
  const lux = ok.filter((r) => cars.find((c) => c.id === r.vehicleId)?.category === 'Luxe').length;
  const pct = ok.length ? lux / ok.length : 0;
  const stats = [[Banknote, 'Chiffre d’affaires', `${revenue.toLocaleString('fr-FR')} DH`], [CalendarCheck, 'Réservations', res.length], [Gauge, 'Taux d’occupation', `${occ} %`], [Users, 'Clients', cus.length]];
  return (<>
    <Head t="Tableau de bord"><span className="text-muted small">{cars.filter((c) => c.status === 'Disponible').length} véhicules disponibles sur {cars.length}</span></Head>
    <div className="row g-3 mb-4">{stats.map(([I, l, v]) => <div className="col-6 col-xl-3" key={l}><div className="stat"><I className="gold mb-2" /><div className="fs-3 fw-bold">{v}</div><small className="text-muted">{l}</small></div></div>)}</div>
    <div className="row g-3 mb-3">
      <div className="col-lg-8"><div className="book-card h-100"><h5>Revenus par mois (DH)</h5>
        <svg viewBox="0 0 320 170" className="w-100">{months.map(([m, v], i) => { const h = (v / max) * 110; return <g key={m}><rect x={14 + i * 51} y={135 - h} width="34" height={h} rx="4" fill="#c9a24b" /><text x={31 + i * 51} y="153" fontSize="10" textAnchor="middle" fill="#888">{m}</text><text x={31 + i * 51} y={129 - h} fontSize="9" textAnchor="middle">{Math.round(v / 1000)}k</text></g>; })}</svg></div></div>
      <div className="col-lg-4"><div className="book-card h-100 text-center"><h5>Luxe vs Normale</h5>
        <svg viewBox="0 0 100 100" width="150"><circle cx="50" cy="50" r="40" fill="none" stroke="#2a2a30" strokeWidth="14" /><circle cx="50" cy="50" r="40" fill="none" stroke="#c9a24b" strokeWidth="14" strokeDasharray={`${pct * 251.3} 251.3`} transform="rotate(-90 50 50)" /><text x="50" y="55" textAnchor="middle" fontSize="16" fontWeight="700">{Math.round(pct * 100)}%</text></svg>
        <div className="small"><span className="gold">●</span> Luxe ({lux}) &nbsp; <span style={{ color: '#2a2a30' }}>●</span> Normale ({ok.length - lux})</div></div></div>
    </div>
    <div className="row g-3">
      <div className="col-lg-6"><div className="book-card h-100"><h5>Voitures les plus louées</h5>{top.map(([c, n]) => <div key={c.id} className="mb-2"><div className="d-flex justify-content-between small"><span>{c.brand} {c.model}</span><strong>{n}</strong></div><div className="bar"><i style={{ width: `${(n / top[0][1]) * 100}%` }} /></div></div>)}</div></div>
      <div className="col-lg-6"><div className="book-card h-100"><h5>Dernières réservations</h5>{res.slice(0, 5).map((r) => <div key={r.id} className="d-flex justify-content-between border-bottom py-2 small"><span>{r.customer} · {r.total} DH</span><span className={`badge bg-${statusClass[r.status]}`}>{r.status}</span></div>)}</div></div>
    </div>
  </>);
}

const empty = { brand: '', model: '', category: 'Luxe', price: '', seats: 5, fuel: 'Essence', transmission: 'Automatique', status: 'Disponible', image: '', description: '', equipment: ['GPS', 'Bluetooth'] };
export function AdminVehicles() {
  const { data, loading, reload } = useFetch(vehicleService.list);
  const { data: cats } = useFetch(categoryService.list);
  const [form, setForm] = useState(null);
  const [err, setErr] = useState({});
  const [q, setQ] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const sel = (k, label, opts) => <div className="col-6 mb-3"><label className="form-label small fw-bold">{label}</label><select className="form-select" value={form[k]} onChange={set(k)}>{opts.map((o) => <option key={o}>{o}</option>)}</select></div>;
  const save = async (e) => {
    e.preventDefault();
    const x = {};
    if (!form.brand.trim()) x.brand = 'Requis';
    if (!form.model.trim()) x.model = 'Requis';
    if (!(+form.price > 0)) x.price = 'Prix invalide';
    setErr(x);
    if (Object.keys(x).length) return;
    await (form.id ? vehicleService.update(form.id, { ...form, price: +form.price, seats: +form.seats }) : vehicleService.create({ ...form, price: +form.price, seats: +form.seats }));
    setForm(null); reload();
  };
  const del = async (v) => { if (window.confirm(`Supprimer ${v.brand} ${v.model} ?`)) { await vehicleService.remove(v.id); reload(); } };
  const list = (data || []).filter((v) => `${v.brand} ${v.model}`.toLowerCase().includes(q.toLowerCase()));
  return (<>
    <Head t="Véhicules"><div className="d-flex gap-2"><input className="form-control" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} /><button className="btn btn-gold text-nowrap" onClick={() => { setErr({}); setForm(empty); }}><Plus size={16} /> Ajouter</button></div></Head>
    {loading ? <Spinner /> : <div className="book-card table-responsive"><table className="table align-middle"><thead><tr><th>Véhicule</th><th>Catégorie</th><th>Prix / jour</th><th>Statut</th><th /></tr></thead><tbody>
      {list.map((v) => <tr key={v.id}><td><div className="d-flex align-items-center gap-2"><div className="mini"><CarImage src={v.image} alt={v.brand} /></div>{v.brand} {v.model}</div></td><td><span className={`badge ${v.category === 'Luxe' ? 'bg-dark text-warning' : 'bg-light text-dark border'}`}>{v.category}</span></td><td>{v.price} DH</td>
        <td><select className={`form-select form-select-sm status-${vClass[v.status].split(' ')[0]}`} value={v.status} onChange={(e) => vehicleService.update(v.id, { status: e.target.value }).then(reload)}>{Object.keys(vClass).map((s) => <option key={s}>{s}</option>)}</select></td>
        <td className="text-end text-nowrap"><button className="btn btn-sm btn-outline-dark me-1" aria-label="Modifier" onClick={() => { setErr({}); setForm(v); }}><Pencil size={14} /></button><button className="btn btn-sm btn-outline-danger" aria-label="Supprimer" onClick={() => del(v)}><Trash2 size={14} /></button></td></tr>)}</tbody></table></div>}
    {form && <div className="modal-back"><form className="book-card modal-box" onSubmit={save} noValidate>
      <h4 className="mb-3">{form.id ? 'Modifier le véhicule' : 'Nouveau véhicule'}</h4>
      <div className="row"><div className="col-6"><Field label="Marque" value={form.brand} onChange={set('brand')} error={err.brand} /></div><div className="col-6"><Field label="Modèle" value={form.model} onChange={set('model')} error={err.model} /></div>
        <div className="col-6"><Field label="Prix / jour (DH)" type="number" value={form.price} onChange={set('price')} error={err.price} /></div><div className="col-6"><Field label="Places" type="number" value={form.seats} onChange={set('seats')} /></div>
        {sel('category', 'Catégorie', cats || ['Luxe', 'Normale'])}{sel('transmission', 'Boîte', ['Automatique', 'Manuelle'])}{sel('fuel', 'Carburant', ['Essence', 'Diesel', 'Hybride', 'Électrique'])}{sel('status', 'Statut', Object.keys(vClass))}</div>
      <Field label="URL de la photo" value={form.image} onChange={set('image')} placeholder="https://… ou /images/ma-voiture.jpg" />
      <div className="d-flex gap-2 justify-content-end"><button type="button" className="btn btn-outline-dark" onClick={() => setForm(null)}>Annuler</button><button className="btn btn-gold">Enregistrer</button></div>
    </form></div>}
  </>);
}

export function AdminReservations() {
  const { data, loading, reload } = useFetch(reservationService.list);
  const { data: cars } = useFetch(vehicleService.list);
  const [f, setF] = useState('');
  const car = (id) => (cars || []).find((c) => c.id === id);
  const act = (r, s, l, cls) => <button key={s} className={`btn btn-sm btn-outline-${cls} me-1`} onClick={() => reservationService.setStatus(r.id, s).then(reload)}>{l}</button>;
  const list = (data || []).filter((r) => !f || r.status === f);
  return (<><Head t="Réservations"><select className="form-select w-auto" value={f} onChange={(e) => setF(e.target.value)}><option value="">Tous les statuts</option>{Object.keys(statusClass).map((s) => <option key={s}>{s}</option>)}</select></Head>
    {loading ? <Spinner /> : <div className="book-card table-responsive"><table className="table align-middle"><thead><tr><th>Réf.</th><th>Client</th><th>Véhicule</th><th>Période</th><th>Remise</th><th>Total</th><th>Paiement</th><th>Statut</th><th>Actions</th></tr></thead><tbody>
      {list.map((r) => { const c = car(r.vehicleId); return <tr key={r.id}><td>#{r.id}</td><td>{r.customer}</td><td>{c ? `${c.brand} ${c.model}` : '-'}</td><td className="small">{r.start} → {r.end}</td>
        <td className="small">{r.mode === 'livraison' ? `Livraison · ${r.zone} (+${r.deliveryFee} DH)` : 'Agence'}</td><td>{r.total} DH</td><td className="small">{r.payment === 'en ligne' ? r.paymentStatus || 'Payé' : 'À l’agence'}</td><td><span className={`badge bg-${statusClass[r.status]}`}>{r.status}</span></td>
        <td className="text-nowrap">{r.status === 'En attente' && [act(r, 'Confirmée', 'Confirmer', 'success'), act(r, 'Annulée', 'Refuser', 'danger')]}{r.status === 'Confirmée' && [act(r, 'Terminée', 'Terminer', 'dark'), act(r, 'Annulée', 'Annuler', 'danger')]}<button className="btn btn-sm btn-gold" onClick={() => downloadContract(r, c)}><FileDown size={14} /> Contrat</button></td></tr>; })}</tbody></table></div>}</>);
}

export function AdminCustomers() {
  const { data, loading, reload } = useFetch(userService.list);
  const { data: res } = useFetch(reservationService.list);
  const [q, setQ] = useState('');
  const list = (data || []).filter((u) => `${u.name} ${u.email} ${u.cin || ''}`.toLowerCase().includes(q.toLowerCase()));
  return (<><Head t="Clients"><input className="form-control w-auto" placeholder="Nom, email ou CIN…" value={q} onChange={(e) => setQ(e.target.value)} /></Head>
    {loading ? <Spinner /> : <div className="book-card table-responsive"><table className="table align-middle"><thead><tr><th>Nom</th><th>Email</th><th>Téléphone</th><th>CIN</th><th>Permis</th><th>Documents</th><th>Réserv.</th><th>Statut</th><th /></tr></thead><tbody>
      {list.map((u) => <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.phone || '-'}</td><td>{u.cin || '-'}</td><td>{u.permis || '-'}</td><td className="small">{u.cinFile ? 'CIN + permis (PDF)' : '-'}</td><td>{(res || []).filter((r) => r.userId === u.id).length}</td><td><span className={`badge bg-${u.blocked ? 'danger' : 'success'}`}>{u.blocked ? 'Bloqué' : 'Actif'}</span></td>
        <td className="text-end"><button className={`btn btn-sm btn-outline-${u.blocked ? 'success' : 'danger'}`} onClick={() => userService.setBlocked(u.id, !u.blocked).then(reload)}>{u.blocked ? <><Check size={14} /> Débloquer</> : <><Ban size={14} /> Bloquer</>}</button></td></tr>)}</tbody></table></div>}</>);
}
