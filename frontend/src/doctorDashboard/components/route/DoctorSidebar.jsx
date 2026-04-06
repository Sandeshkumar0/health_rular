import { NavLink } from 'react-router-dom';
import MesysLogo from '../../../components/common/MesysLogo';

const navItems = [
  { label: 'Overview', path: '/doctor/dashboard' },
  { label: 'Appointments', path: '/doctor/appointments' },
  { label: 'Patient Case', path: '/doctor/patient/1' },
  { label: 'Consultation', path: '/doctor/consultation/1' },
  { label: 'Prescriptions', path: '/doctor/prescriptions' },
];

export default function DoctorSidebar({ onLogout }) {
  return (
    <aside className="doctor-sidebar">
      <div className="doctor-sidebar__brand">
        <MesysLogo size="sm" className="doctor-sidebar__logo" />
        <div className="doctor-sidebar__title">Doctor Suite</div>
      </div>

      <nav className="doctor-sidebar__nav">
        {navItems.map((item) => (
          <NavLink key={item.path} to={item.path} className={({ isActive }) => `doctor-sidebar__link ${isActive ? 'active' : ''}`}>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <button className="doctor-sidebar__logout" onClick={onLogout}>
        Logout
      </button>
    </aside>
  );
}
