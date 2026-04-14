import { useEffect, useState } from 'react';
import { Languages, Wifi, WifiOff } from 'lucide-react';
import { usePatientData } from '../../../shared/usePatientData';


const LANGUAGE_STORAGE_KEY = 'mesys_patient_language';
const PATIENT_LOGIN_STORAGE_KEY = 'mesys_patient_login_profile_id';

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'clinical-monitor', label: 'ICD + ICU' },
  { id: 'pharmacies', label: 'Pharmacies' },
  { id: 'records', label: 'Records' },
  { id: 'vitals', label: 'Vitals' },
  { id: 'appointments', label: 'Appointments' },
  { id: 'reports', label: 'Reports' },
];

const TAB_TRANSLATIONS = {
  EN: {
    Dashboard: 'Dashboard',
    'ICD + ICU': 'ICD + ICU',
    Pharmacies: 'Pharmacies',
    Records: 'Records',
    Vitals: 'Vitals',
    Appointments: 'Appointments',
    Reports: 'Reports',
    logout: 'Logout',
  },
  HI: {
    Dashboard: '????????',
    'ICD + ICU': 'ICD + ICU',
    Pharmacies: '????????',
    Records: '?????????',
    Vitals: '???????',
    Appointments: '????????????',
    Reports: '?????????',
    logout: '??????',
  },
};

export default function Navbar({ active, setActive, onLogout }) {
  const { data, updateData } = usePatientData();
  const [language, setLanguage] = useState('EN');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const patient = data.patient;
  const patientProfiles = data.patientProfiles || [];
  const activeProfile = patientProfiles.find((profile) => profile.id === data.activePatientProfileId) || null;
  const loggedInProfileId = localStorage.getItem(PATIENT_LOGIN_STORAGE_KEY);
  const visibleProfiles =
    loggedInProfileId && activeProfile
      ? patientProfiles.filter((profile) => profile.id === loggedInProfileId)
      : patientProfiles;
  const initials = patient.name
    .split(' ')
    .filter(Boolean)
    .map((chunk) => chunk[0])
    .join('')
    .slice(0, 2);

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

  const [showMenu, setShowMenu] = useState(false);
  const toggleProfileMenu = () => setShowMenu((prev) => !prev);
  const copy = TAB_TRANSLATIONS[language] || TAB_TRANSLATIONS.EN;

  const handleProfileSelect = (profileId) => {
    updateData((current) => ({
      ...current,
      activePatientProfileId: profileId,
    }));
    setShowMenu(false);
  };

  return (
    <nav className="nav patient-route-topbar">
      <div className="patient-route-brand">
        <img src="/logo.png" className="logo-img patient-logo" alt="MESYS Health" />
      </div>

      <div className="nav-tabs patient-route-nav">
        {TABS.map((tab) => (
          <button key={tab.id} className={`nav-tab${active === tab.id ? ' active' : ''}`} onClick={() => setActive(tab.id)}>
            {copy[tab.label] || tab.label}
          </button>
        ))}
      </div>

      <div className="nav-right patient-route-right">
        <div className={`patient-nav-network ${isOnline ? 'is-online' : 'is-offline'}`}>
          {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span>{isOnline ? 'Online' : 'Offline'}</span>
        </div>
        <button
          type="button"
          className="patient-lang-toggle"
          onClick={toggleLanguage}
          title="Toggle Language"
          aria-label="Toggle language"
        >
          <Languages size={15} />
          <span>{language}</span>
        </button>

        <div className="profile-wrapper">
          <div className="nav-avatar" onClick={toggleProfileMenu}>
            {initials}
          </div>

          {showMenu && (
            <div className="profile-dropdown">
              {visibleProfiles.length ? (
                visibleProfiles.map((profile) => (
                  <button key={profile.id} type="button" onClick={() => handleProfileSelect(profile.id)}>
                    {`Profile: ${profile.label}`}
                  </button>
                ))
              ) : null}
              <button>Profile</button>
              <button>Settings</button>
              {onLogout && <button onClick={onLogout}>{copy.logout || 'Logout'}</button>}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
