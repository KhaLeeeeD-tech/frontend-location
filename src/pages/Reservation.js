import { useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Store, Truck, FileDown, Lock } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import { vehicleService } from '../services/vehicleService';
import { reservationService } from '../services/reservationService';
import { paymentService } from '../services/paymentService';
import { optionService } from '../services/optionService';
import { useAuth } from '../context/AuthContext';
import { days } from '../services/api';
import { downloadContract } from '../utils/contract';
import CarImage from '../components/CarImage';
import Spinner from '../components/Spinner';
import Field from '../components/Field';

const luhn = (n) => { const s = n.replace(/\s/g, ''); if (!/^\d{13,19}$/.test(s)) return false; let t = 0; [...s].reverse().forEach((d, i) => { let x = +d; if (i % 2) { x *= 2; if (x > 9) x -= 9; } t += x; }); return t % 10 === 0; };
const validExp = (v) => { const m = /^(\d{2})\/(\d{2})$/.exec(v); if (!m) return false; const mo = +m[1]; return mo >= 1 && mo <= 12 && new Date(2000 + +m[2], mo) > new Date(); };

export default function Reservation() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const { user } = useAuth();
  const { data: v, loading } = useFetch(() => vehicleService.get(id), [id]);
  const { data: ref } = useFetch(optionService.all);
  const [f, setF] = useState({ start: sp.get('start') || '', end: sp.get('end') || '', mode: 'agence', zone: '', address: '', opts: [], payment: 'agence', name: user?.name || '', email: user?.email || '', phone: user?.phone || '', cin: user?.cin || '', permis: user?.permis || '' });
  const [err, setErr] = useState({});
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);
  const [card, setCard] = useState({ number: '', holder: '', exp: '', cvv: '' });
  if (!user) return <Navigate to="/login" replace />; // seul un client connecté peut réserver
  if (loading || !ref) return <Spinner />;
  if (!v) return <div className="container py-5 mt-5">Véhicule introuvable.</div>;
  if (user.blocked) return <div className="container py-5 mt-5"><div className="alert alert-danger">Votre compte est bloqué. Contactez l’agence.</div></div>;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const n = days(f.start, f.end);
  const chosen = ref.options.filter((o) => f.opts.includes(o.id));
  const optTotal = chosen.reduce((s, o) => s + o.price * n, 0);
  const fee = f.mode === 'livraison' ? ref.zones.find((z) => z.name === f.zone)?.fee || 0 : 0;
  const total = n * v.price + optTotal + fee;
  const today = new Date().toISOString().slice(0, 10);
  const toggle = (oid) => setF({ ...f, opts: f.opts.includes(oid) ? f.opts.filter((x) => x !== oid) : [...f.opts, oid] });
  const submit = async (e) => {
    e.preventDefault();
    const x = {};
    if (!f.start || f.start < today) x.start = 'Date invalide';
    if (n < 1) x.end = 'Retour après le départ';
    if (f.mode === 'livraison' && !f.zone) x.zone = 'Choisissez une zone';
    if (f.mode === 'livraison' && f.address.trim().length < 5) x.address = 'Adresse requise';
    if (f.name.trim().length < 3) x.name = 'Nom complet requis';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Email invalide';
    if (!/^[+\d\s]{8,}$/.test(f.phone)) x.phone = 'Téléphone invalide';
    if (f.cin.trim().length < 5) x.cin = 'CIN requis';
    if (f.permis.trim().length < 5) x.permis = 'N° de permis requis';
    if (f.payment === 'en ligne') {
      if (!luhn(card.number)) x.number = 'Numéro de carte invalide';
      if (card.holder.trim().length < 3) x.holder = 'Nom du titulaire requis';
      if (!validExp(card.exp)) x.exp = 'Date invalide (MM/AA)';
      if (!/^\d{3,4}$/.test(card.cvv)) x.cvv = 'CVV invalide';
    }
    setErr(x);
    if (Object.keys(x).length) return;
    setBusy(true);
    let created = null;
    try {
      const online = f.payment === 'en ligne';
      created = await reservationService.create({ userId: user.id, customer: f.name, email: f.email, phone: f.phone, cin: f.cin, permis: f.permis, vehicleId: v.id, start: f.start, end: f.end, options: f.opts, mode: f.mode, zone: f.zone, address: f.address, deliveryFee: fee, payment: f.payment, paymentStatus: online ? 'En cours' : 'À payer à l’agence', total });
      if (online) {
        const p = await paymentService.pay(total, { reservationId: created.id });
        if (p.redirect_url) { window.location.href = p.redirect_url; return; }
        if (!p.paid) throw new Error('Paiement refusé. Vérifiez votre carte.');
        created = { ...created, paymentStatus: 'Payé', paymentRef: p.reference };
        await reservationService.setPayment(created.id, 'Payé', p.reference);
      }
      setDone(created);
    } catch (er) {
      if (created) reservationService.setStatus(created.id, 'Annulée'); // paiement échoué : on libère la voiture
      setErr({ form: er.response?.data?.message || er.message });
      setBusy(false);
    }
  };
  if (done) return (
    <div className="container py-5 mt-5 text-center" style={{ maxWidth: 560 }}>
      <CheckCircle2 size={64} className="gold mb-3" /><h1 className="display-font">Réservation envoyée</h1>
      <p>Référence <strong>#{done.id}</strong> · {v.brand} {v.model} du {done.start} au {done.end}. Total : <strong>{done.total} DH</strong>{done.mode === 'livraison' && <> (livraison à {done.zone} incluse)</>}.{done.paymentStatus === 'Payé' && <> Paiement en ligne reçu (réf. {done.paymentRef}).</>}</p>
      <div className="d-flex gap-2 justify-content-center flex-wrap"><button className="btn btn-gold" onClick={() => downloadContract(done, v)}><FileDown size={16} /> Télécharger le contrat (PDF)</button><Link className="btn btn-outline-dark" to="/dashboard">Mes réservations</Link></div>
    </div>);
  const Mode = ({ k, I, t, s }) => <button type="button" className={`seg ${f.mode === k ? 'on' : ''}`} onClick={() => setF({ ...f, mode: k })}><I size={22} /><strong>{t}</strong><small>{s}</small></button>;
  return (
    <div className="container py-5 mt-5">
      <h1 className="display-font mb-4">Finaliser votre réservation</h1>
      <form className="row g-4" onSubmit={submit} noValidate>
        <div className="col-lg-7 book-card">
          <h5 className="mb-3">Dates</h5>
          <div className="row"><div className="col-6"><Field label="Départ" type="date" min={today} value={f.start} onChange={set('start')} error={err.start} /></div><div className="col-6"><Field label="Retour" type="date" min={f.start || today} value={f.end} onChange={set('end')} error={err.end} /></div></div>
          <h5 className="my-3">Remise du véhicule</h5>
          <div className="d-flex gap-3 mb-3"><Mode k="agence" I={Store} t="À l’agence" s="Gratuit" /><Mode k="livraison" I={Truck} t="Livraison" s="Frais selon la zone" /></div>
          {f.mode === 'livraison' && <>
            <div className="mb-3"><label className="form-label small fw-bold">Zone de livraison</label><select className={`form-select ${err.zone ? 'is-invalid' : ''}`} value={f.zone} onChange={set('zone')}><option value="">Choisir…</option>{ref.zones.map((z) => <option key={z.name} value={z.name}>{z.name} (+{z.fee} DH)</option>)}</select>{err.zone && <div className="text-danger small">{err.zone}</div>}</div>
            <Field label="Adresse de livraison" value={f.address} onChange={set('address')} error={err.address} placeholder="Hôtel, rue, numéro…" /></>}
          <h5 className="my-3">Options</h5>
          <div className="row g-2 mb-3">{ref.options.map((o) => <div className="col-md-4" key={o.id}><label className={`opt ${f.opts.includes(o.id) ? 'on' : ''}`}><input type="checkbox" checked={f.opts.includes(o.id)} onChange={() => toggle(o.id)} /> {o.name}<small className="d-block text-muted">+{o.price} DH / jour</small></label></div>)}</div>
          <h5 className="my-3">Vos informations</h5>
          <Field label="Nom complet" value={f.name} onChange={set('name')} error={err.name} />
          <div className="row"><div className="col-md-6"><Field label="Email" type="email" value={f.email} onChange={set('email')} error={err.email} /></div><div className="col-md-6"><Field label="Téléphone" value={f.phone} onChange={set('phone')} error={err.phone} /></div></div>
          <div className="row"><div className="col-md-6"><Field label="CIN" value={f.cin} onChange={set('cin')} error={err.cin} /></div><div className="col-md-6"><Field label="N° de permis" value={f.permis} onChange={set('permis')} error={err.permis} /></div></div>
          <h5 className="my-3">Paiement</h5>
          <div className="d-flex gap-4">{[['agence', 'Payer à l’agence'], ['en ligne', 'Payer en ligne']].map(([k, l]) => <label key={k}><input type="radio" name="pay" checked={f.payment === k} onChange={() => setF({ ...f, payment: k })} /> {l}</label>)}</div>
          {f.payment === 'en ligne' && <div className="card-box mt-3">
            <div className="small text-muted mb-3"><Lock size={14} /> Paiement sécurisé</div>
            <Field label="Numéro de carte" inputMode="numeric" maxLength={19} placeholder="1234 5678 9012 3456" value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value.replace(/[^\d ]/g, '') })} error={err.number} />
            <Field label="Titulaire de la carte" value={card.holder} onChange={(e) => setCard({ ...card, holder: e.target.value })} error={err.holder} />
            <div className="row"><div className="col-6"><Field label="Expiration" placeholder="MM/AA" maxLength={5} value={card.exp} onChange={(e) => { const d = e.target.value.replace(/\D/g, '').slice(0, 4); setCard({ ...card, exp: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d }); }} error={err.exp} /></div><div className="col-6"><Field label="CVV" type="password" inputMode="numeric" maxLength={4} value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') })} error={err.cvv} /></div></div>
          </div>}
        </div>
        <div className="col-lg-5"><div className="book-card sticky-top" style={{ top: 100 }}>
          <CarImage src={v.image} alt={`${v.brand} ${v.model}`} className="summary-img" />
          <h4 className="display-font mt-3">{v.brand} {v.model}</h4>
          <div className="small">
            <div className="d-flex justify-content-between"><span>Location ({n} j × {v.price} DH)</span><span>{n * v.price} DH</span></div>
            {chosen.map((o) => <div className="d-flex justify-content-between" key={o.id}><span>{o.name}</span><span>{o.price * n} DH</span></div>)}
            {f.mode === 'livraison' && <div className="d-flex justify-content-between"><span>Livraison {f.zone}</span><span>{fee} DH</span></div>}
          </div>
          <div className="total mt-3"><span>Total</span><strong>{total} DH</strong></div>
          {err.form && <div className="alert alert-danger py-2 mt-3 mb-0">{err.form}</div>}
          <button className="btn btn-gold w-100 btn-lg mt-3" disabled={busy}>{busy ? 'Traitement…' : f.payment === 'en ligne' ? `Payer ${total} DH` : 'Confirmer la réservation'}</button>
        </div></div>
      </form>
    </div>
  );
}
