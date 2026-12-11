import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Users, Fuel, Settings2, Check, CalendarCheck } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import { vehicleService } from '../services/vehicleService';
import { days } from '../services/api';
import CarImage from '../components/CarImage';
import Spinner from '../components/Spinner';
import Field from '../components/Field';

const views = [{ transform: 'scale(1)' }, { transform: 'scale(1.6)', transformOrigin: 'left center' }, { transform: 'scale(1.6)', transformOrigin: 'right center' }];
export default function VehicleDetails() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data: v, loading } = useFetch(() => vehicleService.get(id), [id]);
  const [view, setView] = useState(0);
  const [d, setD] = useState({ start: '', end: '' });
  const [err, setErr] = useState('');
  if (loading) return <Spinner />;
  if (!v) return <div className="container py-5 mt-5"><p>Véhicule introuvable.</p><Link to="/vehicles" className="btn btn-gold">Voir la flotte</Link></div>;
  const n = days(d.start, d.end);
  const today = new Date().toISOString().slice(0, 10);
  const go = (e) => {
    e.preventDefault();
    if (!d.start || d.start < today) return setErr('Choisissez une date de départ valide.');
    if (n < 1) return setErr('La date de retour doit suivre le départ.');
    nav(`/reservation/${v.id}?start=${d.start}&end=${d.end}`);
  };
  const name = `${v.brand} ${v.model}`;
  return (
    <div className="container py-5 mt-5">
      <Link to="/vehicles" className="small gold">Retour aux véhicules</Link>
      <div className="row g-5 mt-1">
        <div className="col-lg-7">
          <div className="gallery"><CarImage src={v.image} alt={name} style={views[view]} /></div>
          <div className="d-flex gap-2 mt-2">{views.map((s, i) => <button key={i} className={`thumb ${view === i ? 'active' : ''}`} onClick={() => setView(i)} aria-label={`Vue ${i + 1}`}><CarImage src={v.image} alt={name} style={s} /></button>)}</div>
          <h2 className="display-font mt-5">Description</h2><p>{v.description}</p>
          <h2 className="display-font h4 mt-4">Équipements</h2>
          <div className="row">{v.equipment.map((e) => <div className="col-6 col-md-4 mb-2" key={e}><Check size={16} className="gold" /> {e}</div>)}</div>
        </div>
        <div className="col-lg-5"><div className="book-card">
          <small className="text-muted">{v.brand} · {v.category}</small>
          <h1 className="display-font">{v.model}</h1>
          <div className="d-flex gap-3 text-muted my-3"><span><Users size={16} /> {v.seats} places</span><span><Fuel size={16} /> {v.fuel}</span><span><Settings2 size={16} /> {v.transmission}</span></div>
          <p className="fs-2 gold mb-1">{v.price} DH <small className="fs-6 text-muted">/ jour</small></p>
          <p className="small text-success"><CalendarCheck size={16} /> Disponible dès aujourd’hui</p>
          <form onSubmit={go} noValidate>
            <div className="row"><div className="col-6"><Field label="Départ" type="date" min={today} value={d.start} onChange={(e) => { setD({ ...d, start: e.target.value }); setErr(''); }} /></div><div className="col-6"><Field label="Retour" type="date" min={d.start || today} value={d.end} onChange={(e) => { setD({ ...d, end: e.target.value }); setErr(''); }} /></div></div>
            {err && <div className="text-danger small mb-2">{err}</div>}
            {n > 0 && <div className="total">{n} jour{n > 1 && 's'} × {v.price} DH <strong>{n * v.price} DH</strong></div>}
            <button className="btn btn-gold w-100 btn-lg mt-3">Réserver ce véhicule</button>
          </form>
        </div></div>
      </div>
    </div>
  );
}
