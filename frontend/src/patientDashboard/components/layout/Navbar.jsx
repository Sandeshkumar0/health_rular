import { usePatientData } from '../../../shared/usePatientData';
import MesysLogo from '../common/MesysLogo';

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'pharmacies', label: 'Pharmacies' },
  { id: 'records', label: 'Records' },
  { id: 'vitals', label: 'Vitals' },
  { id: 'appointments', label: 'Appointments' },
  { id: 'reports', label: 'Reports' },
];

export default function Navbar({ active, setActive, onLogout }) {
  const { data } = usePatientData();
  const patient = data.patient;
  const initials = patient.name
    .split(' ')
    .filter(Boolean)
    .map((chunk) => chunk[0])
    .join('')
    .slice(0, 2);

  return (
    <nav className="nav patient-route-topbar">
      <div className="patient-route-brand">
        <MesysLogo size="sm" className="patient-route-logo" />
      </div>

      <div className="nav-tabs patient-route-nav">
        {TABS.map((tab) => (
          <button key={tab.id} className={`nav-tab${active === tab.id ? ' active' : ''}`} onClick={() => setActive(tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="nav-right patient-route-right">
        <div className="patient-route-profile">
          <div className="nav-avatar">{initials}</div>
          <div>
            <div className="nav-name">{patient.name}</div>
            <div className="nav-role">{patient.id}</div>
          </div>
        </div>
        {onLogout ? (
          <button className="nav-logout" onClick={onLogout}>
            Logout
          </button>
        ) : null}
      </div>
    </nav>
  );
}
