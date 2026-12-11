import { Link } from 'react-router-dom';
import { Users, Fuel, Settings2 } from 'lucide-react';
import CarImage from './CarImage';
export default function VehicleCard({ v }) {
  return (
    <article className="car-card h-100">
      <div className="car-card-img"><CarImage src={v.image} alt={`${v.brand} ${v.model}`} /><span className="badge-gold">{v.category}</span></div>
      <div className="p-4">
        <small className="text-muted">{v.brand}</small>
        <h3 className="display-font h4 mb-3">{v.model}</h3>
        <div className="d-flex gap-3 small text-muted mb-3">
          <span><Users size={15} /> {v.seats}</span><span><Fuel size={15} /> {v.fuel}</span><span><Settings2 size={15} /> {v.transmission}</span>
        </div>
        <div className="d-flex justify-content-between align-items-center">
          <div><strong className="fs-4 gold">{v.price} DH</strong><small className="text-muted"> / jour</small></div>
          <div className="d-flex gap-2"><Link to={`/vehicles/${v.id}`} className="btn btn-sm btn-outline-dark">Détails</Link>{v.status === 'Maintenance' ? <span className="badge bg-secondary align-self-center">Indisponible</span> : <Link to={`/reservation/${v.id}`} className="btn btn-sm btn-gold">Réserver</Link>}</div>
        </div>
      </div>
    </article>
  );
}
