import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
// Champ de formulaire avec message d'erreur et affichage du mot de passe
export default function Field({ label, error, type = 'text', ...p }) {
  const [show, setShow] = useState(false);
  const pw = type === 'password';
  return (
    <div className="mb-3">
      <label className="form-label small fw-bold">{label}</label>
      <div className="position-relative">
        <input className={`form-control ${error ? 'is-invalid' : ''}`} type={pw && show ? 'text' : type} {...p} />
        {pw && <button type="button" className="eye" aria-label="Afficher le mot de passe" onClick={() => setShow(!show)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>}
      </div>
      {error && <div className="text-danger small mt-1">{error}</div>}
    </div>
  );
}
