import { useState } from 'react';
import { Link } from 'react-router-dom';
import Field from '../components/Field';

export const About = () => (
  <div className="container py-5 mt-5" style={{ maxWidth: 820 }}>
    <h1 className="display-font mb-4">À propos de Drive Luxe</h1>
    <p className="lead">Depuis 2014, nous mettons entre vos mains des véhicules d’exception, avec la discrétion et la précision d’un service de conciergerie.</p>
    <p>Notre flotte est renouvelée tous les deux ans, chaque voiture est inspectée avant le départ et notre équipe reste joignable jour et nuit. Livraison à l’aéroport, à l’hôtel ou à domicile, avec assurance tous risques incluse.</p>
    <Link to="/vehicles" className="btn btn-gold mt-3">Parcourir la flotte</Link>
  </div>
);
export function Contact() {
  const [f, setF] = useState({ name: '', email: '', message: '' });
  const [err, setErr] = useState({});
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    const x = {};
    if (f.name.trim().length < 3) x.name = 'Nom requis';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Email invalide';
    if (f.message.trim().length < 10) x.message = '10 caractères minimum';
    setErr(x); setSent(!Object.keys(x).length);
  };
  return (
    <div className="container py-5 mt-5" style={{ maxWidth: 620 }}>
      <h1 className="display-font mb-4">Contactez-nous</h1>
      {sent ? <div className="alert alert-success">Merci, votre message a bien été envoyé. Nous répondons sous 24 h.</div> : (
        <form onSubmit={submit} noValidate>
          <Field label="Nom" value={f.name} onChange={set('name')} error={err.name} />
          <Field label="Email" type="email" value={f.email} onChange={set('email')} error={err.email} />
          <div className="mb-3"><label className="form-label small fw-bold">Message</label><textarea rows="5" className={`form-control ${err.message ? 'is-invalid' : ''}`} value={f.message} onChange={set('message')} />{err.message && <div className="text-danger small">{err.message}</div>}</div>
          <button className="btn btn-gold">Envoyer le message</button>
        </form>)}
    </div>
  );
}
