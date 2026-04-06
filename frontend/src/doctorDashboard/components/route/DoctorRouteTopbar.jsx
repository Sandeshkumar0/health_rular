import { NavLink } from 'react-router-dom';
import MesysLogo from '../../../components/common/MesysLogo';

const navItems = [
  { label: 'Dashboard', path: '/doctor/dashboard' },
  { label: 'Appointments', path: '/doctor/appointments' },
  { label: 'Prescriptions', path: '/doctor/prescriptions' },
  { label: 'Patient Case', path: '/doctor/patient/1' },
];

export default function DoctorRouteTopbar({ onLogout }) {
  return (
    <header className="doctor-route-topbar">
      <div className="doctor-route-brand">
        <MesysLogo size="sm" className="doctor-route-logo" />
      </div>

      <nav className="doctor-route-nav">
        {navItems.map((item) => (
          <NavLink key={item.path} to={item.path} className={({ isActive }) => `doctor-route-link ${isActive ? 'active' : ''}`}>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <button className="doctor-route-logout" onClick={onLogout}>
        Logout
      </button>
    </header>
  );
}
