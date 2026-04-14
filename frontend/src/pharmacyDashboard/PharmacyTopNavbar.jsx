
import { Settings, Wifi, WifiOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const NAV_ITEMS = [
  { id: 'requests', label: 'Requests' },
  { id: 'inventory', label: 'Inventory' },
  { id: 'history', label: 'History' },
];

export default function PharmacyTopNavbar({
  pharmacyName,
  activeView,
  onViewChange,
  onLogout,
}) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);
  const pharmacyInitials = pharmacyName
    ? pharmacyName
      .split(' ')
      .filter(Boolean)
      .map((chunk) => chunk[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
    : 'PH';

  useEffect(() => {
    const onlineHandler = () => setIsOnline(true);
    const offlineHandler = () => setIsOnline(false);
    const outsideClickHandler = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setShowProfileMenu(false);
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
    <header className="pharmacy-route-topbar">
      <img src="/logo.png" alt="MESYS Health" className="logo-img pharmacy-logo" />

      <nav className="pharmacy-route-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`pharmacy-route-link ${activeView === item.id ? 'active' : ''}`}
            onClick={() => onViewChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="pharmacy-route-right">
        <div className={`pharmacy-nav-network ${isOnline ? 'is-online' : 'is-offline'}`}>
          {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span>{isOnline ? 'Online' : 'Offline'}</span>
        </div>

        <button type="button" className="pharmacy-settings-btn" aria-label="Settings">
          <Settings size={15} />
          <span>Settings</span>
        </button>

        <div className="pharmacy-profile-menu-wrap" ref={profileMenuRef}>
          <button
            type="button"
            className="pharmacy-avatar-btn"
            onClick={() => setShowProfileMenu((prev) => !prev)}
            title={pharmacyName || 'Pharmacy'}
            aria-label="Open profile menu"
          >
            {pharmacyInitials}
          </button>

          {showProfileMenu && (
            <div className="pharmacy-profile-menu">
              <button
                type="button"
                className="pharmacy-profile-item"
                onClick={() => setShowProfileMenu(false)}
              >
                Profile Settings
              </button>
              <button
                type="button"
                className="pharmacy-profile-item is-danger"
                onClick={onLogout}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
