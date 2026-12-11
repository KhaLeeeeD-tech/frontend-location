import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Car, CalendarCheck, Users, LogOut, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { logout } = useAuth();
  const nav = useNavigate();
  const items = [['/admin', 'Tableau de bord', LayoutDashboard], ['/admin/vehicles', 'Véhicules', Car], ['/admin/reservations', 'Réservations', CalendarCheck], ['/admin/customers', 'Clients', Users]];
  return (
    <div className="admin">
      <aside className={open ? 'open' : ''}>
        <Link to="/" className="logo mb-4 d-block">DRIVE <span>LUXE</span></Link>
        {items.map(([to, l, I]) => <NavLink key={to} end={to === '/admin'} to={to} onClick={() => setOpen(false)}><I size={18} /> {l}</NavLink>)}
        <button onClick={() => { logout(); nav('/'); }}><LogOut size={18} /> Déconnexion</button>
      </aside>
      <section><button className="btn btn-dark d-lg-none mb-3" onClick={() => setOpen(!open)}><Menu size={18} /> Menu</button><Outlet /></section>
    </div>
  );
}
