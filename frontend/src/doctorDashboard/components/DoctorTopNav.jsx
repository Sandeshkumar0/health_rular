export default function DoctorTopNav({ profile, alertCount = 0, onAlertClick, onLogout }) {
  return (
    <header className="doctor-topnav">
      <div className="doctor-brand-wrap">
        <div className="doctor-brand-icon">+</div>
        <div className="doctor-brand">MediCare Pro</div>
      </div>

      <div className="doctor-topnav__meta">
        <button className="doctor-alert-btn" onClick={onAlertClick}>
          <span className="dot dot-red" /> {alertCount} Alerts
        </button>

        <div className="doctor-topnav__profile">
          <div className="doctor-avatar">{profile.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>
          <div>
            <div className="doctor-topnav__name">{profile.name}</div>
            <div className="doctor-topnav__spec">
              {profile.specialization} · {profile.qualification}
            </div>
          </div>
        </div>

        <button className="doctor-nav-btn" onClick={onLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}
