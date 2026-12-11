import { Link } from 'react-router-dom';
export default function Footer() {
  return (
    <footer className="dl-footer">
      <div className="container row g-4 mx-auto">
        <div className="col-md-4"><div className="logo mb-3">DRIVE <span>LUXE</span></div><p className="small opacity-75">Location de voitures premium avec livraison à domicile, assurance incluse et assistance 24h/24.</p></div>
        <div className="col-6 col-md-2"><h6>Navigation</h6><Link to="/vehicles">Véhicules</Link><Link to="/about">À propos</Link><Link to="/contact">Contact</Link></div>
        <div className="col-6 col-md-3"><h6>Compte</h6><Link to="/login">Connexion</Link><Link to="/register">Inscription</Link><Link to="/dashboard">Mes réservations</Link></div>
        <div className="col-md-3"><h6>Contact</h6><p className="small opacity-75 mb-1">12 Avenue Mohammed V, Agadir</p><p className="small opacity-75 mb-1">+212 5 28 00 00 00</p><p className="small opacity-75">contact@driveluxe.com</p></div>
      </div>
      <div className="text-center small opacity-50 pt-4">© {new Date().getFullYear()} Drive Luxe. Tous droits réservés.</div>
    </footer>
  );
}
