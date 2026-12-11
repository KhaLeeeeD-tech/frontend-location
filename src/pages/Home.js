import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Clock, Headphones, Award } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import { vehicleService } from '../services/vehicleService';
import { categoryService } from '../services/categoryService';
import VehicleCard from '../components/VehicleCard';
import Spinner from '../components/Spinner';
import Field from '../components/Field';

const why = [[ShieldCheck, 'Assurance tous risques', 'Incluse dans chaque location, sans franchise cachée.'], [Clock, 'Livraison rapide', 'À votre hôtel, domicile ou à l’aéroport.'], [Headphones, 'Assistance 24h/24', 'Une équipe dédiée joignable à toute heure.'], [Award, 'Flotte récente', 'Véhicules de moins de deux ans, contrôlés avant chaque départ.']];

export default function Home() {
  const nav = useNavigate();
  const [f, setF] = useState({ location: '', start: '', end: '', category: '' });
  const [err, setErr] = useState({});
  const { data: cars, loading } = useFetch(vehicleService.list);
  const { data: cats } = useFetch(categoryService.list);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const today = new Date().toISOString().slice(0, 10);
  const submit = (e) => {
    e.preventDefault();
    const x = {};
    if (!f.location.trim()) x.location = 'Indiquez un lieu';
    if (!f.start || f.start < today) x.start = 'Date invalide';
    if (!f.end || f.end <= f.start) x.end = 'Doit suivre le départ';
    setErr(x);
    if (!Object.keys(x).length) nav(`/vehicles?${new URLSearchParams({ category: f.category, start: f.start, end: f.end })}`);
  };
  return (
    <>
      <section className="hero">
        <div className="container position-relative">
          <h1 className="display-font hero-title">Trouvez votre<br />voiture idéale</h1>
          <p className="lead opacity-75 mb-4" style={{ maxWidth: 520 }}>Des véhicules d’exception, livrés où vous voulez, quand vous voulez.</p>
          <Link to="/vehicles" className="btn btn-gold btn-lg">Découvrir la flotte</Link>
          <form className="search-box" onSubmit={submit} noValidate>
            <div className="row g-3 align-items-start">
              <div className="col-lg-3"><Field label="Lieu de prise en charge" placeholder="Ville ou aéroport" value={f.location} onChange={set('location')} error={err.location} /></div>
              <div className="col-6 col-lg-2"><Field label="Départ" type="date" min={today} value={f.start} onChange={set('start')} error={err.start} /></div>
              <div className="col-6 col-lg-2"><Field label="Retour" type="date" min={f.start || today} value={f.end} onChange={set('end')} error={err.end} /></div>
              <div className="col-lg-3 mb-3"><label className="form-label small fw-bold">Catégorie</label><select className="form-select" value={f.category} onChange={set('category')}><option value="">Toutes</option>{(cats || []).map((c) => <option key={c}>{c}</option>)}</select></div>
              <div className="col-lg-2 pt-lg-4"><button className="btn btn-gold w-100 mt-lg-1">Rechercher</button></div>
            </div>
          </form>
        </div>
      </section>
      <section className="container section">
        <div className="d-flex justify-content-between align-items-end mb-4"><h2 className="display-font">Véhicules à la une</h2><Link to="/vehicles" className="gold fw-bold">Tout voir</Link></div>
        {loading ? <Spinner /> : <div className="row g-4">{(cars || []).slice(0, 3).map((v) => <div className="col-md-6 col-lg-4" key={v.id}><VehicleCard v={v} /></div>)}</div>}
      </section>
      <section className="dark-band"><div className="container">
        <h2 className="display-font mb-5">Pourquoi Drive Luxe</h2>
        <div className="row g-4">{why.map(([I, t, d]) => <div className="col-sm-6 col-lg-3" key={t}><I className="gold mb-3" size={32} /><h5>{t}</h5><p className="opacity-75 small">{d}</p></div>)}</div>
      </div></section>
      <section className="container section">
        <h2 className="display-font mb-4">Catégories populaires</h2>
        <div className="row g-3">{(cats || []).map((c) => <div className="col-6 col-md-4 col-lg" key={c}><Link to={`/vehicles?category=${c}`} className="cat-tile">{c}</Link></div>)}</div>
      </section>
    </>
  );
}
