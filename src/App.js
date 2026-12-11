import { Routes, Route, Navigate, Link } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import { useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Vehicles from './pages/Vehicles';
import VehicleDetails from './pages/VehicleDetails';
import Reservation from './pages/Reservation';
import { Login, Register } from './pages/Auth';
import Dashboard from './pages/Dashboard';
import { About, Contact } from './pages/Static';
import { Overview, AdminVehicles, AdminReservations, AdminCustomers } from './pages/admin/Admin';

function Guard({ admin, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}
const NotFound = () => (<div className="container py-5 text-center"><h1 className="display-font">404</h1><p>Cette page n'existe pas.</p><Link className="btn btn-gold" to="/">Retour à l'accueil</Link></div>);

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/vehicles" element={<Vehicles />} />
        <Route path="/vehicles/:id" element={<VehicleDetails />} />
        <Route path="/reservation/:id" element={<Reservation />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/dashboard" element={<Guard><Dashboard /></Guard>} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/admin" element={<Guard admin><AdminLayout /></Guard>}>
        <Route index element={<Overview />} />
        <Route path="vehicles" element={<AdminVehicles />} />
        <Route path="reservations" element={<AdminReservations />} />
        <Route path="customers" element={<AdminCustomers />} />
      </Route>
    </Routes>
  );
}
