import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const close = () => { setOpen(false); setMenu(false); };
  return (
    <header className="dl-nav">
      <div className="container d-flex align-items-center justify-content-between">
        <Link to="/" className="logo" onClick={close}>DRIVE <span>LUXE</span></Link>
        <nav className={`dl-links ${open ? 'open' : ''}`}>
          {[['/', 'Accueil'], ['/vehicles', 'Véhicules'], ['/about', 'À propos'], ['/contact', 'Contact']].map(([to, l]) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={close}>{l}</NavLink>))}
          {!user ? (
            <div className="d-flex gap-2 mt-3 mt-lg-0 ms-lg-3"><Link to="/login" onClick={close} className="btn btn-sm btn-outline-light">Connexion</Link><Link to="/register" onClick={close} className="btn btn-sm btn-gold">Inscription</Link></div>
          ) : (
            <div className="position-relative ms-lg-3">
              <button className="btn btn-sm btn-outline-light" onClick={() => setMenu(!menu)}><User size={15} /> {user.name.split(' ')[0]}</button>
              {menu && (<div className="user-menu">
                <Link to="/dashboard" onClick={close}>Mon espace</Link>
                {user.role === 'admin' && <Link to="/admin" onClick={close}>Administration</Link>}
                <button onClick={() => { logout(); close(); nav('/'); }}>Déconnexion</button></div>)}
            </div>)}
        </nav>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
    </header>
  );
}
