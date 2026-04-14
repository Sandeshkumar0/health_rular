import { Settings, Wifi, WifiOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import MesysLogo from '../../../components/common/MesysLogo';

const navItems = [
  { label: 'Dashboard', path: '/doctor/dashboard' },
  { label: 'Appointments', path: '/doctor/appointments' },
  { label: 'ICU Monitoring', path: '/doctor/icu-monitoring' },
  { label: 'Prescriptions', path: '/doctor/prescriptions' },
  { label: 'Patient Case', path: '/doctor/patient/1' },
];

export default function DoctorRouteTopbar({ onLogout }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showMenu, setShowMenu] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const onlineHandler = () => setIsOnline(true);
    const offlineHandler = () => setIsOnline(false);
    const outsideClickHandler = (event) => {
      if (!profileRef.current?.contains(event.target)) {
        setShowMenu(false);
      }
    };

    window.addEventListener('online', onlineHandler);
    window.addEventListener('offline', offlineHandler);
    document.addEventListener('mousedown', outsideClickHandler);

    return () => {
      window.removeEventListener('online', onlineHandler);
      window.removeEventListener('offline', offlineHandler);
      document.removeEventListener('mousedown', outsideClickHandler);
    };
  }, []);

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

      <div className="doctor-route-right">
        <div className={`doctor-route-network ${isOnline ? 'is-online' : 'is-offline'}`}>
          {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span>{isOnline ? 'Online' : 'Offline'}</span>
        </div>

        <button type="button" className="doctor-route-settings" aria-label="Settings">
          <Settings size={15} />
          <span>Settings</span>
        </button>

        <div className="doctor-route-profile" ref={profileRef}>
          <button
            type="button"
            className="doctor-route-avatar"
            aria-label="Open profile menu"
            onClick={() => setShowMenu((prev) => !prev)}
          >
            DR
          </button>

          {showMenu && (
            <div className="doctor-route-dropdown">
              <button type="button">Profile</button>
              <button type="button" onClick={onLogout}>Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
