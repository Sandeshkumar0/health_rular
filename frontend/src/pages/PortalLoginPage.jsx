import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import './PortalLoginPage.css';

const roles = [
  { key: 'patient', label: 'Patient Login', tabLabel: 'Patient', route: '/patient' },
  { key: 'doctor', label: 'Doctor Login', tabLabel: 'Doctor', route: '/doctor' },
  { key: 'admin', label: 'Admin Login', tabLabel: 'Admin', route: '/patient' },
  { key: 'pharmacist', label: 'Pharmacist Login', tabLabel: 'Pharmacist', route: '/pharmacy' },
  { key: 'ambulance', label: 'Ambulance Login', tabLabel: 'Ambulance', route: '/patient' },
];

export default function PortalLoginPage() {
  const [searchParams] = useSearchParams();
  const [activeRole, setActiveRole] = useState('doctor');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchParams.get('skip') === 'doctor') {
      navigate('/doctor');
    }
  }, [searchParams, navigate]);

  const currentRole = roles.find((role) => role.key === activeRole);

  return (
    <div className="portal-page">
      <header className="portal-navbar">
        <div className="portal-nav-inner">
          <div className="portal-logo-box" aria-label="MESYS">
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <path
                d="M24 5a19 19 0 1 0 16.2 29H25.8a10.8 10.8 0 1 1 0-21.6h14.4A18.9 18.9 0 0 0 24 5Z"
                fill="#F5A623"
              />
            </svg>
            <span>MESYS</span>
          </div>
          <button className="portal-logout-btn" type="button" aria-label="Logout">
            <svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 4h6v16h-6" />
              <path d="M10 8l4 4-4 4" />
              <path d="M14 12H3" />
              <rect x="3" y="4" width="11" height="16" rx="2" />
            </svg>
          </button>
        </div>
      </header>

      <main className="portal-content-wrap">
        <section className="portal-hero-full portal-load" style={{ '--from-y': '60px', '--dur': '0.8s', '--delay': '0.3s' }}>
          <div className="portal-hero-inner">
            <div className="portal-hero-left">
              <div className="portal-hero-label portal-load" style={{ '--from-y': '30px', '--dur': '0.8s', '--delay': '0.36s' }}>
                HOSPITAL MANAGEMENT SYSTEM
              </div>
              <h1 className="portal-hero-title portal-load" style={{ '--from-y': '34px', '--dur': '0.8s', '--delay': '0.42s' }}>
                Welcome to MESYS Healthcare
              </h1>
              <p className="portal-hero-copy portal-load" style={{ '--from-y': '34px', '--dur': '0.8s', '--delay': '0.48s' }}>
                Your all-in-one platform for patients, doctors, pharmacy, and ambulance management. Secure. Smart. Seamless.
              </p>
              <div className="portal-chip-row">
                <span className="portal-chip portal-load" style={{ '--from-y': '28px', '--dur': '0.8s', '--delay': '0.54s' }}>Patients</span>
                <span className="portal-chip portal-load" style={{ '--from-y': '28px', '--dur': '0.8s', '--delay': '0.58s' }}>Doctors</span>
                <span className="portal-chip portal-load" style={{ '--from-y': '28px', '--dur': '0.8s', '--delay': '0.62s' }}>Pharmacy</span>
              </div>
            </div>
            <div className="portal-hero-right">
              <div className="portal-ring-wrap portal-load" style={{ '--from-y': '80px', '--dur': '1s', '--delay': '0.5s' }}>
                <div className="portal-ring-1"></div>
                <div className="portal-ring-2"></div>
                <div className="portal-ring-inner">
                  <div className="portal-ring-inner-content">
                    <svg viewBox="0 0 64 64" fill="none" stroke="#2962C8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M32 12v40" />
                      <path d="M12 32h40" />
                    </svg>
                    <span>MESYS</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="portal-login-card portal-load" style={{ '--from-y': '60px', '--dur': '0.8s', '--delay': '0.65s' }}>
          <div className="portal-tabs" role="tablist" aria-label="Select role">
            {roles.map((role) => (
              <button
                key={role.key}
                type="button"
                className={`portal-tab ${activeRole === role.key ? 'is-active' : ''}`}
                onClick={() => setActiveRole(role.key)}
                role="tab"
                aria-selected={activeRole === role.key}
              >
                {role.tabLabel}
              </button>
            ))}
          </div>

          <div className="portal-tabs-divider"></div>

          <div className="portal-field">
            <input className="portal-input" type="text" placeholder="User ID / Mobile" />
          </div>

          <div className="portal-field portal-password-wrap">
            <input
              className="portal-input"
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
            />
            <button
              type="button"
              className={`portal-eye-btn ${showPassword ? 'is-open' : ''}`}
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <svg className="eye-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <svg className="eye-closed" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 3l18 18" />
                <path d="M10.6 10.6A3 3 0 0 0 13.4 13.4" />
                <path d="M9.9 5.1A11.4 11.4 0 0 1 12 5c6.2 0 10 7 10 7a18.7 18.7 0 0 1-3.3 4.1" />
                <path d="M6 6.3C3.6 8 2 12 2 12s3.8 6 10 6c1.3 0 2.5-.3 3.6-.8" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            className="portal-login-btn"
            onClick={() => navigate(currentRole?.route ?? '/home')}
          >
            Login
          </button>

          <p className="portal-register-text">
            New user?{' '}
            <Link to="/register">
              Register here
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
