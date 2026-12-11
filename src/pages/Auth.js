import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Field from '../components/Field';

const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v);
function FileField({ label, file, error, onChange }) {
  return (
    <div className="mb-3">
      <label className="form-label small fw-bold">{label}</label>
      <label className={`filebox ${error ? 'err' : ''}`}><FileText size={18} /><span>{file ? file.name : 'Choisir un fichier PDF (max 2 Mo)'}</span>
        <input type="file" accept="application/pdf" hidden onChange={(e) => onChange(e.target.files[0] || null)} /></label>
      {error && <div className="text-danger small mt-1">{error}</div>}
    </div>
  );
}
const Shell = ({ children }) => (
  <div className="auth">
    <div className="auth-side d-none d-lg-flex"><h2 className="display-font">Chaque trajet<br />mérite une belle voiture.</h2></div>
    <div className="auth-form">{children}</div>
  </div>
);

export function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const x = {};
    if (!emailOk(f.email)) x.email = 'Email invalide';
    if (f.password.length < 6) x.password = '6 caractères minimum';
    setErr(x);
    if (Object.keys(x).length) return;
    setBusy(true);
    try { const u = await login(f); nav(u.role === 'admin' ? '/admin' : '/dashboard'); }
    catch { setErr({ form: 'Identifiants incorrects ou serveur indisponible.' }); setBusy(false); }
  };
  return (
    <Shell><form onSubmit={submit} noValidate style={{ maxWidth: 400, width: '100%' }}>
      <h1 className="display-font">Connexion</h1>
      {err.form && <div className="alert alert-danger py-2">{err.form}</div>}
      <Field label="Email" type="email" value={f.email} onChange={set('email')} error={err.email} />
      <Field label="Mot de passe" type="password" value={f.password} onChange={set('password')} error={err.password} />
      <button className="btn btn-gold w-100 btn-lg" disabled={busy}>{busy ? 'Un instant…' : 'Se connecter'}</button>
      <p className="text-center small mt-3">Pas encore de compte ? <Link to="/register" className="gold">S’inscrire</Link></p>
    </form></Shell>
  );
}

export function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ prenom: '', nom: '', email: '', phone: '', cin: '', permis: '', password: '', confirm: '', cinFile: null, permisFile: null });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pdfError = (file) => (!file ? 'Document requis' : file.type !== 'application/pdf' ? 'Fichier PDF uniquement' : file.size > 2 * 1024 * 1024 ? 'Fichier trop lourd (2 Mo max)' : '');
  const submit = async (e) => {
    e.preventDefault();
    const x = {};
    if (f.prenom.trim().length < 2) x.prenom = 'Prénom requis';
    if (f.nom.trim().length < 2) x.nom = 'Nom requis';
    if (!emailOk(f.email)) x.email = 'Email invalide';
    if (!/^[+\d\s]{8,}$/.test(f.phone)) x.phone = 'Téléphone invalide';
    if (!/^[A-Za-z]{1,2}\d{5,8}$/.test(f.cin.trim())) x.cin = 'CIN invalide (ex : JB123456)';
    if (!/^[\w/-]{5,}$/.test(f.permis.trim())) x.permis = 'N° de permis invalide';
    if (pdfError(f.cinFile)) x.cinFile = pdfError(f.cinFile);
    if (pdfError(f.permisFile)) x.permisFile = pdfError(f.permisFile);
    if (f.password.length < 6) x.password = '6 caractères minimum';
    if (f.confirm !== f.password) x.confirm = 'Les mots de passe diffèrent';
    setErr(x);
    if (Object.keys(x).length) return;
    setBusy(true);
    try { await register(f); nav('/dashboard'); }
    catch (er) { setErr({ form: er.response?.data?.message || 'Inscription impossible. Réessayez.' }); setBusy(false); }
  };
  return (
    <Shell><form onSubmit={submit} noValidate style={{ maxWidth: 560, width: '100%' }}>
      <h1 className="display-font">Créer un compte</h1>
      {err.form && <div className="alert alert-danger py-2">{err.form}</div>}
      <div className="row"><div className="col-6"><Field label="Prénom" value={f.prenom} onChange={set('prenom')} error={err.prenom} /></div><div className="col-6"><Field label="Nom" value={f.nom} onChange={set('nom')} error={err.nom} /></div></div>
      <div className="row"><div className="col-md-6"><Field label="Email" type="email" value={f.email} onChange={set('email')} error={err.email} /></div><div className="col-md-6"><Field label="Téléphone" value={f.phone} onChange={set('phone')} error={err.phone} /></div></div>
      <div className="row"><div className="col-md-6"><Field label="CIN" value={f.cin} onChange={set('cin')} error={err.cin} /></div><div className="col-md-6"><Field label="N° de permis de conduire" value={f.permis} onChange={set('permis')} error={err.permis} /></div></div>
      <div className="row"><div className="col-md-6"><FileField label="Copie de la CIN (PDF)" file={f.cinFile} error={err.cinFile} onChange={(file) => setF({ ...f, cinFile: file })} /></div><div className="col-md-6"><FileField label="Copie du permis (PDF)" file={f.permisFile} error={err.permisFile} onChange={(file) => setF({ ...f, permisFile: file })} /></div></div>
      <div className="row"><div className="col-md-6"><Field label="Mot de passe" type="password" value={f.password} onChange={set('password')} error={err.password} /></div><div className="col-md-6"><Field label="Confirmer" type="password" value={f.confirm} onChange={set('confirm')} error={err.confirm} /></div></div>
      <button className="btn btn-gold w-100 btn-lg" disabled={busy}>{busy ? 'Un instant…' : 'Créer mon compte'}</button>
      <p className="text-center small mt-3">Déjà inscrit ? <Link to="/login" className="gold">Se connecter</Link></p>
    </form></Shell>
  );
}
