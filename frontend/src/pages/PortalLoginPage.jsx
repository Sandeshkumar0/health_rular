import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getHealthData } from '../shared/healthStore';
import { selectDemoPatient } from '../shared/demoPatientSession';
import './PortalLoginPage.css';
import { createElement, lazy, Suspense } from 'react';
import { Activity, ArrowUpRight, ArrowDown, Stethoscope, Pill, HeartPulse } from 'lucide-react';
import './medical.css';

const MedicalScene = lazy(() => import('./MedicalScene'));

const roles = [
  { key: 'patient', label: 'Patient Login', tabLabel: 'Patient', route: '/patient' },
  { key: 'doctor', label: 'Doctor Login', tabLabel: 'Doctor', route: '/doctor' },
  { key: 'admin', label: 'Admin Login', tabLabel: 'Admin', route: '/admin' },
  { key: 'pharmacist', label: 'Pharmacist Login', tabLabel: 'Pharmacy', route: '/pharmacy' },
  { key: 'ambulance', label: 'Ambulance Login', tabLabel: 'Ambulance', route: '/ambulance' },
];

const PATIENT_CREDENTIALS = {
  patient1: {
    password: 'ansh123',
    profileId: 'patient-fatty-liver-standard',
  },
  patient2: {
    password: 'ansh123',
    profileId: 'patient-fatty-liver-alcohol',
  },
  patient3: {
    password: 'ansh123',
    profileId: 'patient-kidney-care',
  },
};

export default function PortalLoginPage() {
  const [searchParams] = useSearchParams();
  const [activeRole, setActiveRole] = useState('doctor');
  const [showPassword, setShowPassword] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [loginUserId, setLoginUserId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (searchParams.get('skip') === 'doctor') {
      navigate('/doctor');
    }
  }, [searchParams, navigate]);

  useEffect(() => {
    if (showAuthModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => { document.body.style.overflow = 'auto'; };
  }, [showAuthModal]);

  const currentRole = roles.find((role) => role.key === activeRole);

  const roleNameMap = {
    patient: 'Patient',
    doctor: 'Doctor',
    admin: 'Admin',
    pharmacist: 'Pharmacy',
    ambulance: 'Ambulance',
  };

  const activeRoleName = roleNameMap[activeRole] || 'User';
  const activeModeLabel = isLogin ? `${activeRoleName} Login` : `${activeRoleName} Sign Up`;
  const handleLogin = () => {
    if (activeRole === 'patient') {
      const normalizedUserId = loginUserId.trim().toLowerCase();
      const matchedCredential = PATIENT_CREDENTIALS[normalizedUserId];

      if (!matchedCredential || matchedCredential.password !== loginPassword) {
        window.alert('Patient login credentials: patient1, patient2, patient3 and password ansh123');
        return;
      }

      selectDemoPatient(matchedCredential.profileId);
    }

    navigate(currentRole?.route ?? '/home');
  };

  const registeredProfiles = showAuthModal && activeRole === 'patient'
    ? getHealthData().patientProfiles.filter((profile) => profile.demoRegistered)
    : [];

  return (
    <div className="portal-page medical">
      <header className="med-nav">
        <a href="#home"><Activity size={32} />Mesys</a>
        <a href="#services">Services</a>
        <button onClick={() => { setIsLogin(true); setShowAuthModal(true); }}>Login</button>
        <button className="med-action" onClick={() => {
          setActiveRole('patient');
          setIsLogin(false);
          setShowAuthModal(true);
        }}>Signup <ArrowUpRight size={17} /></button>
      </header>

      {/* AUTH MODAL OVERLAY */}
      {showAuthModal && (
        <div className="portal-modal-overlay" onClick={() => setShowAuthModal(false)}>
          <section className="portal-login-card portal-modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="portal-modal-close" onClick={() => setShowAuthModal(false)} aria-label="Close">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            <div className="portal-modal-header">
              <img src="/logo.png" alt="EMESYS" className="portal-modal-header-logo" />
              <div className="portal-modal-header-title-wrap">
                <span className="portal-modal-header-title">Smart Healthcare Portal</span>
              </div>
            </div>

            <div className="portal-modal-layout">
              <aside className="portal-modal-brand">
                <img src="/logo.png" alt="MESYS" className="logo-img portal-modal-logo" />
                <div className="portal-modal-brand-text">MESYS Healthcare</div>
                <div className="portal-modal-mode-label">{activeModeLabel}</div>
              </aside>

              <div className="portal-modal-main">
                <div className="auth-toggle-wrapper">
                  <button
                    className={`auth-toggle-btn ${isLogin ? 'active' : ''}`}
                    onClick={() => setIsLogin(true)}
                  >
                    Login
                  </button>
                  <button
                    className={`auth-toggle-btn ${!isLogin ? 'active' : ''}`}
                    onClick={() => setIsLogin(false)}
                  >
                    Sign Up
                  </button>
                </div>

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

                <div className="portal-tabs-divider" />

                <div className="auth-form-container">
                  <div className={`auth-form-slider ${isLogin ? 'show-login' : 'show-signup'}`}>
                    {/* LOGIN PANE */}
                    <div className="auth-form-pane login-pane">
                      <div className="portal-pane-heading-wrap">
                        <div className="portal-pane-heading">{activeModeLabel}</div>
                      </div>
                      {activeRole === 'patient' ? (
                        <>
                          <p>Sample accounts use patient1, patient2, or patient3 with password ansh123.</p>
                          <div className="portal-field">
                            <input
                              className="portal-input"
                              type="text"
                              placeholder="User ID / Mobile"
                              value={loginUserId}
                              onChange={(event) => setLoginUserId(event.target.value)}
                            />
                          </div>
                          <div className="portal-field portal-password-wrap">
                            <input
                              className="portal-input"
                              type={showPassword ? 'text' : 'password'}
                              placeholder="Password"
                              value={loginPassword}
                              onChange={(event) => setLoginPassword(event.target.value)}
                            />
                            <button
                              type="button"
                              className={`portal-eye-btn ${showPassword ? 'is-open' : ''}`}
                              onClick={() => setShowPassword((prev) => !prev)}
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                              <svg
                                className="eye-open"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6Z" />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                              <svg
                                className="eye-closed"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d="M3 3l18 18" />
                                <path d="M10.6 10.6A3 3 0 0 0 13.4 13.4" />
                                <path d="M9.9 5.1A11.4 11.4 0 0 1 12 5c6.2 0 10 7 10 7a18.7 18.7 0 0 1-3.3 4.1" />
                                <path d="M6 6.3C3.6 8 2 12 2 12s3.8 6 10 6c1.3 0 2.5-.3 3.6-.8" />
                              </svg>
                            </button>
                          </div>
                        </>
                      ) : <p>Open the sample staff dashboard.</p>}
                      <button
                        type="button"
                        className="portal-login-btn"
                        onClick={handleLogin}
                      >
                        {activeRole === 'patient' ? 'Login' : 'Open demo dashboard'}
                      </button>
                      {registeredProfiles.length ? (
                        <div className="portal-signup-fields">
                          <p>Profiles saved in this browser</p>
                          {registeredProfiles.map(({ id, patient }) => (
                            <button className="portal-icon-btn" key={id} type="button" onClick={() => {
                              selectDemoPatient(id);
                              navigate('/patient');
                            }}>
                              Open {patient.name}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    {/* SIGNUP PANE */}
                    <div className="auth-form-pane signup-pane">
                      <div className="portal-pane-heading-wrap">
                        <div className="portal-pane-heading">{activeModeLabel}</div>
                      </div>
                      {activeRole === 'patient' ? (
                        <Link className="portal-login-btn" to="/register">Register a demo patient</Link>
                      ) : (
                        <button type="button" className="portal-login-btn" onClick={() => setIsLogin(true)}>
                          Open staff demo options
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      <main id="home">
        <section className="med-hero">
          <div>
            <strong>Rural health network</strong>
            <h1>Care closer<br /><em>to home.</em></h1>
            <p>Book appointments, find medicines and keep your health records together, wherever you live.</p>
            <Link className="med-action" to="/register">Get started <ArrowUpRight /></Link>
            <a href="#services" className="med-more"><ArrowDown size={18} /> Explore services</a>
          </div>
          <Suspense fallback={<div className="medical-scene" />}>
            <MedicalScene />
          </Suspense>
        </section>
        <section id="services">
          <strong>Explore the demo</strong>
          <h2>Choose your portal</h2>
          {[
            ['patient', HeartPulse, 'Patient care', 'Book a visit and review your records.'],
            ['doctor', Stethoscope, 'Doctor dashboard', 'Review appointments and write prescriptions.'],
            ['pharmacist', Pill, 'Pharmacy', 'Check stock and manage medicine requests.'],
          ].map(([role, Icon, name, detail]) => (
            <button key={role} onClick={() => {
              setActiveRole(role);
              setIsLogin(true);
              setShowAuthModal(true);
            }}>
              {createElement(Icon)}<b>{name}</b><span>{detail}</span><ArrowUpRight />
            </button>
          ))}
          <p>Demo environment. Use fictional information only.</p>
        </section>
      </main>
    </div>
  );
}

