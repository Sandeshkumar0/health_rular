import { Bell, Settings } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const navItems = [
  { to: '/home', label: 'Dashboard' },
  { to: '/medical-records', label: 'Records' },
  { to: '/vitals', label: 'Vitals' },
  { to: '/appointments', label: 'Appointments' },
];

export default function TopNav() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="top-nav">
      <div className="page-container top-nav__inner">
        <Link to="/home" className="top-nav__brand" aria-label="Aura Health dashboard">
          <span className="top-nav__brand-text">Aura Health</span>
        </Link>

        <button
          className="top-nav__hamburger"
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`top-nav__links ${menuOpen ? 'is-open' : ''}`}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `top-nav__link ${isActive ? 'is-active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="top-nav__actions">
          <button type="button" className="top-nav__icon-btn" aria-label="Notifications">
            <Bell size={18} />
          </button>
          <button type="button" className="top-nav__icon-btn" aria-label="Settings">
            <Settings size={18} />
          </button>
          <div className="top-nav__profile">
            <div className="top-nav__avatar" aria-hidden="true">
              AJ
            </div>
            <div className="top-nav__profile-text">
              <span className="top-nav__name">Alex Johnson</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
