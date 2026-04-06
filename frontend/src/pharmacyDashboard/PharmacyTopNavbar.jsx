import MesysLogo from '../components/common/MesysLogo';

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
  return (
    <header className="pharmacy-route-topbar">
      <div className="pharmacy-route-brand">
        <MesysLogo size="sm" className="pharmacy-route-logo" />
      </div>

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
        <div className="pharmacy-route-name">{pharmacyName || 'Active Pharmacy'}</div>
        <button className="pharmacy-route-logout" onClick={onLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}
