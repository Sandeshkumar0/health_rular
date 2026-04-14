import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { updateHealthData } from '../shared/healthStore';
import './PortalLoginPage.css';

const roles = [
  { key: 'patient', label: 'Patient Login', tabLabel: 'Patient', route: '/patient' },
  { key: 'doctor', label: 'Doctor Login', tabLabel: 'Doctor', route: '/doctor' },
  { key: 'admin', label: 'Admin Login', tabLabel: 'Admin', route: '/admin' },
  { key: 'pharmacist', label: 'Pharmacist Login', tabLabel: 'Pharmacy', route: '/pharmacy' },
  { key: 'ambulance', label: 'Ambulance Login', tabLabel: 'Ambulance', route: '/ambulance' },
];

const featureData = [
  {
    id: "patient",
    title: "Patient Module",
    icon: "PM",
    items: ["Multilingual interface", "Mobile/Aadhaar registration", "Voice + text symptom input"],
    impact: { title: "Accessibility Index", value: "100%", type: "progress" }
  },
  {
    id: "triage",
    title: "Smart Triage",
    icon: "ST",
    items: ["AI-based symptom analysis", "Auto doctor assignment", "Priority queue for emergency"],
    impact: { title: "Wait Time Reduced By", value: "40%", type: "counter" }
  },
  {
    id: "doctor",
    title: "Doctor Dashboard",
    icon: "DD",
    items: ["Assigned patients list", "Video/chat consultation", "AI-generated prescription"],
    impact: { title: "System Workflow", value: "Live", type: "pulse" }
  },
  {
    id: "ehr",
    title: "EHR System",
    icon: "EHR",
    items: ["Centralized records", "Demographics + history", "Lab + imaging data"],
    impact: { title: "Data Synchronization", value: "100%", type: "progress" }
  }
];

const timelineFlowData = [
  { id: 'patient', icon: 'P', label: 'Patient', detail: 'Patient symptoms are captured from voice, text, or assisted registration.' },
  { id: 'ai', icon: 'AI', label: 'AI Analysis', detail: 'AI triages urgency and suggests the most relevant consultation path.' },
  { id: 'doctor', icon: 'D', label: 'Doctor', detail: 'Doctor reviews records and confirms clinical diagnosis quickly.' },
  { id: 'pharmacy', icon: 'RX', label: 'Pharmacy', detail: 'Digital prescription reaches pharmacy for faster medicine fulfillment.' },
  { id: 'recovery', icon: 'R', label: 'Recovery', detail: 'Follow-ups and monitoring continue through the patient dashboard.' },
];

const PATIENT_LOGIN_STORAGE_KEY = 'mesys_patient_login_profile_id';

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
  const [openFeatureIndex, setOpenFeatureIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [loginUserId, setLoginUserId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const navigate = useNavigate();

  // Impact metrics counters
  const [stats, setStats] = useState({ doctors: 0, villages: 0, prescriptions: 0, diagnosis: 0 });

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

  // Simulated animated counter effect for "Real Impact" section
  useEffect(() => {
    let interval = null;
    let ticks = 0;
    interval = setInterval(() => {
      ticks++;
      setStats(prev => ({
        doctors: Math.min(prev.doctors + 3, 120),
        villages: Math.min(prev.villages + 1, 50),
        prescriptions: Math.min(prev.prescriptions + 80, 3000),
        diagnosis: Math.min(prev.diagnosis + 1, 40)
      }));
      if (ticks > 50) clearInterval(interval);
    }, 40);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setVisible(true);
  }, []);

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
  const activeTimelineIndex = timelineFlowData.length - 1;

  const handleLogin = () => {
    if (activeRole === 'patient') {
      const normalizedUserId = loginUserId.trim().toLowerCase();
      const matchedCredential = PATIENT_CREDENTIALS[normalizedUserId];

      if (!matchedCredential || matchedCredential.password !== loginPassword) {
        window.alert('Patient login credentials: patient1, patient2, patient3 and password ansh123');
        return;
      }

      localStorage.setItem(PATIENT_LOGIN_STORAGE_KEY, matchedCredential.profileId);
      updateHealthData((current) => ({
        ...current,
        activePatientProfileId: matchedCredential.profileId,
      }));
    }

    navigate(currentRole?.route ?? '/home');
  };

  const renderSignupFields = () => {
    switch(activeRole) {
      case 'patient':
        return (
          <>
            <div className="portal-field-row">
              <input className="portal-input" type="text" placeholder="Full Name (e.g. Rahul Sharma)" />
              <input className="portal-input" type="text" placeholder="Age / Gender" />
            </div>
            <div className="portal-field">
              <input className="portal-input" type="text" placeholder="Mobile Number" />
            </div>
            <div className="portal-field">
              <input className="portal-input" type="text" placeholder="Aadhaar Number (Optional)" />
            </div>
            <div className="portal-field">
             <input className="portal-input" type="text" placeholder="Guardian Details (Optional)" />
            </div>
            <div className="portal-field">
              <select className="portal-input">
                <option>Preferred Language: English</option>
                <option>Hindi (हिंदी)</option>
                <option>Odia (ଓଡ଼ିଆ)</option>
              </select>
            </div>
          </>
        );
      case 'doctor':
        return (
          <>
            <div className="portal-field">
              <input className="portal-input" type="text" placeholder="Dr. Name (e.g. Dr. Priya Singh)" />
            </div>
            <div className="portal-field-row">
              <input className="portal-input" type="text" placeholder="Specialization (e.g. Cardiology)" />
              <input className="portal-input" type="text" placeholder="License ID" />
            </div>
            <div className="portal-field">
              <select className="portal-input">
                <option>Availability: Full Time</option>
                <option>Part Time / On Call</option>
              </select>
            </div>
          </>
        );
      case 'pharmacist':
        return (
          <>
            <div className="portal-field">
              <input className="portal-input" type="text" placeholder="Pharmacy Name (e.g. Apollo Pharmacy)" />
            </div>
            <div className="portal-field">
              <input className="portal-input" type="text" placeholder="Location / Pincode" />
            </div>
            <div className="portal-field">
               <input className="portal-input" type="text" placeholder="License Number" />
            </div>
            <div className="portal-field dummy-toggle">
              <label>
                 <input type="checkbox" defaultChecked /> Ready to receive automated stock alerts
              </label>
            </div>
          </>
        );
      default:
        return (
          <>
            <div className="portal-field">
              <input className="portal-input" type="text" placeholder="Full Name" />
            </div>
            <div className="portal-field">
              <input className="portal-input" type="email" placeholder="Email Address" />
            </div>
            <div className="portal-field">
              <input className="portal-input" type="text" placeholder="Role Request ID" />
            </div>
          </>
        );
    }
  }

  return (
    <div className="portal-page">

      {/* TOP NAVBAR (restored) */}
      <header className="portal-navbar">
        <div className="portal-nav-inner">
          <div className="portal-logo-box" aria-label="MESYS">
            <img src="/logo.png" alt="MESYS" className="portal-logo-img" />
          </div>
          <div className="portal-nav-right">
            <button
              type="button"
              className="nav-login-btn"
              onClick={() => {
                setIsLogin(true);
                setShowAuthModal(true);
              }}
            >
              Login
            </button>
            <button
              type="button"
              className="nav-signup-btn"
              onClick={() => {
                setIsLogin(false);
                setShowAuthModal(true);
              }}
            >
              Signup
            </button>
          </div>
        </div>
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
                      <button
                        type="button"
                        className="portal-login-btn"
                        onClick={handleLogin}
                      >
                        Login
                      </button>
                    </div>

                    {/* SIGNUP PANE */}
                    <div className="auth-form-pane signup-pane">
                      <div className="portal-pane-heading-wrap">
                        <div className="portal-pane-heading">{activeModeLabel}</div>
                      </div>
                      <div className="portal-signup-fields">
                        {renderSignupFields()}
                        <div className="portal-extras-row">
                          <button type="button" className="portal-icon-btn">
                            <span>MIC</span>{' ' }
                            Voice Input
                          </button>
                          <div className="portal-file-upload">
                            <label>
                              <span>DOC</span>{' ' }
                              Attach Reports
                              <input type="file" style={{ display: 'none' }} />
                            </label>
                          </div>
                        </div>
                        <div className="dummy-preview">Preview: No files attached</div>
                      </div>
                      <button
                        type="button"
                        className="portal-login-btn"
                        onClick={() => navigate(currentRole?.route ?? '/home')}
                      >
                        Create Account
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      <main className="portal-content-wrap">
        {/* PROJECT HERO SECTION */}
        <section id="top" className="project-hero-section portal-load" style={{ '--from-y': '20px', '--dur': '0.7s', '--delay': '0.15s' }}>
          <div className="project-hero-inner">
            <div className="project-hero-left">
              <p className="project-hero-kicker">SMART HEALTHCARE AI PLATFORM</p>
              <h1 className="project-hero-title">Solve rural healthcare problems faster with practical AI guidance</h1>
              <p className="project-hero-text">
                No complex dashboards, no confusion. Describe the problem and MESYS guides patients, doctors, and pharmacies on one connected platform.
              </p>
            </div>
            <div
              className="project-hero-right"
              role="img"
              aria-label="Healthcare hero image"
              onContextMenu={(event) => event.preventDefault()}
              onDragStart={(event) => event.preventDefault()}
            >
              <img
                className="project-hero-image"
                src="/hero-rural-healthcare.png"
                alt="Doctor consulting a rural patient in a healthcare center"
                draggable="false"
              />
            </div>
          </div>
        </section>

        {/* STICKY NOTES SECTION - PROBLEMS */}
        <section id="problems" className="portal-extended-section sticky-section portal-load" style={{ '--from-y': '40px', '--dur': '0.8s', '--delay': '0.7s' }}>
          <h2 className="section-title">Problems in Rural Healthcare</h2>
          <div className="sticky-notes-grid">
            <div className="sticky-note bg-yellow" style={{ '--rot': '-2deg' }}>
              <div className="pin"></div>
              <h3>Lack of Doctors</h3>
              <p>Severe shortage of specialized healthcare professionals in remote areas.</p>
            </div>
            <div className="sticky-note bg-blue" style={{ '--rot': '3deg' }}>
              <div className="pin"></div>
              <h3>Delayed Diagnosis</h3>
              <p>Patients travel long distances leading to critical delays in care.</p>
            </div>
            <div className="sticky-note bg-pink" style={{ '--rot': '-1deg' }}>
              <div className="pin"></div>
              <h3>Medicine Issues</h3>
              <p>Unreliable supply chain for essential medicines and vaccines.</p>
            </div>
            <div className="sticky-note bg-green" style={{ '--rot': '2deg' }}>
              <div className="pin"></div>
              <h3>Poor Record Management</h3>
              <p>Paper-based records get lost, making continuous care impossible.</p>
            </div>
          </div>
        </section>

        {/* HOW MESYS SOLVES THIS - INTERACTIVE SHOWCASE */}
        <section id="solutions" className="portal-extended-section showcase-section portal-load" style={{ '--from-y': '40px', '--dur': '0.8s', '--delay': '0.8s' }}>
          <h2 className="section-title">How MESYS Solves This</h2>
          <div className="showcase-faq-list">
            {featureData.map((feat, idx) => {
              const isOpen = openFeatureIndex === idx;

              return (
                <article key={feat.id} className={`showcase-faq-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="showcase-faq-toggle"
                    aria-expanded={isOpen}
                    aria-controls={`showcase-faq-answer-${feat.id}`}
                    onClick={() => setOpenFeatureIndex((prev) => (prev === idx ? null : idx))}
                  >
                    <span className="showcase-faq-head">
                      <span className="sc-icon">{feat.icon}</span>
                      <span className="sc-title">How we solve problems with {feat.title}</span>
                    </span>
                    <span className="showcase-faq-arrow" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </span>
                  </button>

                  <div id={`showcase-faq-answer-${feat.id}`} className="showcase-faq-answer" hidden={!isOpen}>
                    <p className="showcase-faq-label">Solutions</p>
                    <ul className="showcase-faq-points">
                      {feat.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                      <li>
                        <strong>{feat.impact.title}:</strong>{' '}
                        {feat.impact.value}
                        {feat.impact.type === 'counter' ? ' Faster' : ''}
                      </li>
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* RURAL SCENARIOS SECTION */}
        <section id="rural" className="portal-extended-section rural-scenario-section portal-load" style={{ '--from-y': '40px', '--dur': '0.8s', '--delay': '0.9s' }}>
          <h2 className="section-title">Built for Rural India</h2>
          <div className="scenario-container">
            <div className="feature-experience">
               <div className="fe-left">
                  <div className="fe-illustration">
                     <div className="signal-bars">
                        <span className="bar low"></span>
                        <span className="bar low"></span>
                        <span className="bar off"></span>
                        <span className="bar off"></span>
                     </div>
                     <h5>Low Connectivity Area</h5>
                  </div>
               </div>
               <div className="fe-right">
                  <h3>Offline Mode</h3>
                  <div className="fe-steps">
                     <div className="fe-step"><span className="step-num">1</span> <p>User enters data offline</p></div>
                     <div className="fe-step"><span className="step-num pulse">2</span> <p>System stores locally</p></div>
                     <div className="fe-step"><span className="step-num green">3</span> <p>Auto sync when online</p></div>
                  </div>
               </div>
            </div>
            
            <div className="feature-experience">
               <div className="fe-left">
                  <div className="fe-illustration flex-col">
                     <span style={{fontSize: '32px', fontWeight: 700}}>SMS</span>
                     <h5>SMS Fallback</h5>
                  </div>
               </div>
               <div className="fe-right">
                  <h3>Voice & SMS</h3>
                  <div className="fe-steps">
                     <div className="fe-step"><span className="step-num">1</span> <p>Input via dialect voice</p></div>
                     <div className="fe-step"><span className="step-num pulse">2</span> <p>AI transcribes properly</p></div>
                     <div className="fe-step"><span className="step-num green">3</span> <p>Critical SMS updates sent</p></div>
                  </div>
               </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS (PROCESS FLOW) */}
        <section className="portal-extended-section timeline-section portal-load" style={{ '--from-y': '40px', '--dur': '0.8s', '--delay': '1.0s' }}>
          <h2 className="section-title">How It Works</h2>
          <div className="timeline-wrap">
             <div className="timeline-line"></div>
             <div className={`timeline ${visible ? 'is-animate' : ''}`}>
                {timelineFlowData.map((step, index) => {
                  const isActive = index === activeTimelineIndex;
                  const boxDelay = index * 300;
                  const arrowDelay = boxDelay + 150;

                  return (
                    <div
                      key={step.id}
                      className={`timeline-node ${visible ? 'is-visible' : ''}`}
                    >
                      <div
                        className={`timeline-step ${isActive ? 'is-active' : ''}`}
                        style={{
                          opacity: visible ? 1 : 0,
                          transform: visible ? 'translateX(0)' : 'translateX(-16px)',
                          transitionProperty: 'opacity, transform, box-shadow, border-color, backdrop-filter',
                          transitionDuration: '500ms, 500ms, 300ms, 300ms, 300ms',
                          transitionTimingFunction:
                            'cubic-bezier(0.25, 0.46, 0.45, 0.94), cubic-bezier(0.25, 0.46, 0.45, 0.94), ease, ease, ease',
                          transitionDelay: visible ? `${boxDelay}ms` : '0ms',
                        }}
                      >
                        <div className="ts-icon">{step.icon}</div>
                        <p>{step.label}</p>
                      </div>
                      {index < timelineFlowData.length - 1 && (
                        <span
                          className={`timeline-arrow ${visible ? 'is-visible' : ''}`}
                          aria-hidden="true"
                          style={{
                            opacity: visible ? 1 : 0,
                            transform: visible ? 'translateX(0)' : 'translateX(-16px)',
                            transitionProperty: 'opacity, transform, color',
                            transitionDuration: '500ms, 500ms, 300ms',
                            transitionTimingFunction:
                              'cubic-bezier(0.25, 0.46, 0.45, 0.94), cubic-bezier(0.25, 0.46, 0.45, 0.94), ease',
                            transitionDelay: visible ? `${arrowDelay}ms` : '0ms',
                          }}
                        >
                          &rarr;
                        </span>
                      )}
                    </div>
                  );
                })}
             </div>
             <div className="timeline-detail-box timeline-detail-live">
               <strong>{timelineFlowData[activeTimelineIndex].label}:</strong>{' '}
               {timelineFlowData[activeTimelineIndex].detail}
             </div>
          </div>
        </section>

        {/* REAL IMPACT SECTION */}
        <section id="impact" className="portal-extended-section impact-stats-section portal-load" style={{ '--from-y': '40px', '--dur': '0.8s', '--delay': '1.1s' }}>
          <h2 className="section-title">Real Impact</h2>
          <div className="impact-stats-grid">
            <div className="metric-card">
              <div className="mc-glow"></div>
              <h3 className="stat-number">{stats.doctors}+</h3>
              <p className="stat-label">Doctors Connected</p>
            </div>
            <div className="metric-card">
              <div className="mc-glow"></div>
              <h3 className="stat-number">{stats.villages}+</h3>
              <p className="stat-label">Villages Covered</p>
            </div>
            <div className="metric-card">
              <div className="mc-glow"></div>
              <h3 className="stat-number">{stats.prescriptions}+</h3>
              <p className="stat-label">Prescriptions</p>
            </div>
            <div className="metric-card">
              <div className="mc-glow"></div>
              <h3 className="stat-number">{stats.diagnosis}%</h3>
              <p className="stat-label">Faster Diagnosis</p>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="portal-footer">
        <div className="portal-footer-shell">
          <div className="footer-content">
            <div className="footer-brand">
              <img src="/logo.png" className="logo-img login-logo footer-logo" alt="MESYS Health" />
              <p className="footer-brand-tag">MESYS Healthcare</p>
              <p className="footer-brand-text">
                Smart digital healthcare workflows built to connect patients, doctors, pharmacies, and rural communities on one reliable platform.
              </p>
            </div>

            <div className="footer-links-group">
              <h4>Quick Links</h4>
              <div className="footer-links">
                <a href="#top">Home</a>
                <a href="#solutions">Solutions</a>
                <a href="#rural">Built for Rural India</a>
                <a href="#impact">Impact</a>
              </div>
            </div>

            <div className="footer-contact">
              <h4>Contact</h4>
              <a
                href="https://emesyssoftware.com/contact"
                target="_blank"
                rel="noreferrer"
                className="footer-contact-link"
              >
                https://emesyssoftware.com/contact
              </a>
            </div>
          </div>

          <div className="footer-social-bar">
            <a href="https://emesyssoftware.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="footer-social-link">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="footer-social-icon">
                <rect x="3" y="3" width="18" height="18" rx="5" ry="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
              </svg>
            </a>
            <a href="https://emesyssoftware.com/contact" target="_blank" rel="noreferrer" aria-label="Twitter" className="footer-social-link">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="footer-social-icon">
                <path
                  d="M21 6.5c-.6.3-1.3.5-2 .6.7-.4 1.3-1 1.5-1.8-.7.4-1.5.7-2.3.9A3.5 3.5 0 0 0 12.2 9c0 .3 0 .6.1.9-2.9-.1-5.5-1.5-7.2-3.7-.3.5-.5 1-.5 1.7 0 1.2.6 2.2 1.5 2.8-.5 0-1-.2-1.5-.4 0 1.7 1.2 3.2 2.9 3.5-.3.1-.7.1-1 .1-.2 0-.5 0-.7-.1.5 1.5 1.9 2.6 3.6 2.6A7 7 0 0 1 4 18.2 9.8 9.8 0 0 0 9.3 20c6.3 0 9.8-5.4 9.8-10.1v-.5c.7-.5 1.3-1.1 1.9-1.9Z"
                  fill="currentColor"
                />
              </svg>
            </a>
          </div>

          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} MESYS Healthcare. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

