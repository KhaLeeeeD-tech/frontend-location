import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import { vehicleService } from '../services/vehicleService';
import { categoryService } from '../services/categoryService';
import VehicleCard from '../components/VehicleCard';
import Spinner from '../components/Spinner';

export default function Vehicles() {
  const [sp] = useSearchParams();
  const { data: cars, loading } = useFetch(vehicleService.list);
  const { data: cats } = useFetch(categoryService.list);
  const [f, setF] = useState({ q: '', category: sp.get('category') || '', brand: '', transmission: '', fuel: '', max: 5000, sort: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const brands = [...new Set((cars || []).map((c) => c.brand))];
  const list = useMemo(() => {
    let r = (cars || []).filter((v) => (!f.q || `${v.brand} ${v.model}`.toLowerCase().includes(f.q.toLowerCase())) && (!f.category || v.category === f.category) && (!f.brand || v.brand === f.brand) && (!f.transmission || v.transmission === f.transmission) && (!f.fuel || v.fuel === f.fuel) && v.price <= f.max);
    if (f.sort) r = [...r].sort((a, b) => (f.sort === 'asc' ? a.price - b.price : b.price - a.price));
    return r;
  }, [cars, f]);
  const reset = () => setF({ q: '', category: '', brand: '', transmission: '', fuel: '', max: 5000, sort: '' });
  return (
    <div className="container py-5 mt-5">
      <h1 className="display-font mb-4">Notre flotte</h1>
      <div className="filters row g-3 mb-4">
        <div className="col-lg-3"><input className="form-control" placeholder="Rechercher une marque ou un modèle" value={f.q} onChange={set('q')} /></div>
        <div className="col-6 col-lg-2"><select className="form-select" value={f.category} onChange={set('category')}><option value="">Catégorie</option>{(cats || []).map((c) => <option key={c}>{c}</option>)}</select></div>
        <div className="col-6 col-lg-2"><select className="form-select" value={f.brand} onChange={set('brand')}><option value="">Marque</option>{brands.map((b) => <option key={b}>{b}</option>)}</select></div>
        <div className="col-6 col-lg-2"><select className="form-select" value={f.transmission} onChange={set('transmission')}><option value="">Boîte</option><option>Automatique</option><option>Manuelle</option></select></div>
        <div className="col-6 col-lg-2"><select className="form-select" value={f.fuel} onChange={set('fuel')}><option value="">Carburant</option><option>Essence</option><option>Diesel</option><option>Hybride</option><option>Électrique</option></select></div>
        <div className="col-6 col-lg-3"><select className="form-select" value={f.sort} onChange={set('sort')}><option value="">Trier par prix</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option></select></div>
        <div className="col-lg-6"><label className="small">Prix maximum : <strong>{f.max} DH / jour</strong></label><input type="range" className="form-range" min="100" max="5000" step="100" value={f.max} onChange={set('max')} /></div>
        <div className="col-lg-6 text-lg-end"><button className="btn btn-outline-dark" onClick={reset}>Réinitialiser</button></div>
      </div>
      {loading ? <Spinner /> : list.length === 0 ? <div className="text-center py-5"><p>Aucun véhicule ne correspond à ces critères.</p><button className="btn btn-gold" onClick={reset}>Afficher toute la flotte</button></div>
        : <div className="row g-4">{list.map((v) => <div className="col-md-6 col-xl-4" key={v.id}><VehicleCard v={v} /></div>)}</div>}
    </div>
  );
}
