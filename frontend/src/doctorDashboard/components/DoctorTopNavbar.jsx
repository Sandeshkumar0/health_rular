import { Languages, Menu, Wifi, WifiOff, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const LANGUAGE_STORAGE_KEY = 'mesys_doctor_language';

export default function DoctorTopNavbar({ active, setActive, counts = {}, doctorName, onLogout }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [language, setLanguage] = useState('EN');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const doctorInitials = doctorName
    ? doctorName
      .split(' ')
      .filter(Boolean)
      .map((chunk) => chunk[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
    : 'DR';

  useEffect(() => {
    const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (savedLanguage === 'EN' || savedLanguage === 'HI') {
      setLanguage(savedLanguage);
    }
  }, []);

  useEffect(() => {
    const onlineHandler = () => setIsOnline(true);
    const offlineHandler = () => setIsOnline(false);
    window.addEventListener('online', onlineHandler);
    window.addEventListener('offline', offlineHandler);
    return () => {
      window.removeEventListener('online', onlineHandler);
      window.removeEventListener('offline', offlineHandler);
    };
  }, []);

  const toggleLanguage = () => {
    const nextLanguage = language === 'EN' ? 'HI' : 'EN';
    setLanguage(nextLanguage);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
  };

  const mainItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'appointments', label: 'Appointments', badge: counts.pending ? String(counts.pending) : null },
    { id: 'patients', label: 'Patients' },
    { id: 'icu-monitoring', label: 'ICU Monitoring' },
  ];

  // const toolItems = [
  //   { id: 'analytics', label: 'Health Trends' },
  //   { id: 'prescriptions', label: 'Prescriptions' },
  //   { id: 'reports', label: 'Lab Reports', badge: counts.missingReports ? String(counts.missingReports) : null, danger: true },
  // ];

  const allItems = mainItems;
  // const allItems = [...mainItems, ...toolItems];

  return (
    <>
      <nav className="doctor-top-navbar">
        <div className="doctor-navbar-container">
          {/* Logo */}
          <div className="doctor-navbar-brand">
            <img src="/logo.png" className="logo-img doctor-logo" alt="MESYS Health" />
          </div>

          {/* Desktop Menu */}
          <div className="doctor-navbar-menu-desktop">
            {allItems.map((item) => (
              <button
                key={item.id}
                className={`doctor-navbar-item ${active === item.id ? 'is-active' : ''}`}
                onClick={() => {
                  setActive(item.id);
                  setMobileMenuOpen(false);
                }}
              >
                <span>{item.label}</span>
                {item.badge ? (
                  <span className={`doctor-navbar-badge ${item.danger ? 'is-danger' : ''}`}>
                    {item.badge}
                  </span>
                ) : null}
              </button>
            ))}
          </div>

          {/* Right Section */}
          <div className="doctor-navbar-right">
            <div className={`doctor-nav-network ${isOnline ? 'is-online' : 'is-offline'}`}>
              {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
              <span>{isOnline ? 'Online' : 'Offline'}</span>
            </div>
            <button
              type="button"
              className="doctor-lang-toggle"
              onClick={toggleLanguage}
              title="Toggle Language"
              aria-label="Toggle language"
            >
              <Languages size={15} />
              <span>{language}</span>
            </button>
            <div className="doctor-navbar-profile">
              <div className="doctor-navbar-avatar">
                {doctorInitials}
              </div>
              <div className="doctor-navbar-info">
                <div className="doctor-navbar-name">{doctorName || 'Dr. Smith'}</div>
                <div className="doctor-navbar-title">Doctor</div>
              </div>
            </div>
            <button className="doctor-navbar-logout" onClick={onLogout}>
              Logout
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button className="doctor-navbar-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="doctor-navbar-mobile-menu">
            {allItems.map((item) => (
              <button
                key={item.id}
                className={`doctor-navbar-mobile-item ${active === item.id ? 'is-active' : ''}`}
                onClick={() => {
                  setActive(item.id);
                  setMobileMenuOpen(false);
                }}
              >
                <span>{item.label}</span>
                {item.badge ? (
                  <span className={`doctor-navbar-badge ${item.danger ? 'is-danger' : ''}`}>
                    {item.badge}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        )}
      </nav>
    </>
  );
}
