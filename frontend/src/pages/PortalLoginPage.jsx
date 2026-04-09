import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import './PortalLoginPage.css';

const roles = [
  { key: 'patient', label: 'Patient Login', tabLabel: 'Patient', route: '/patient' },
  { key: 'doctor', label: 'Doctor Login', tabLabel: 'Doctor', route: '/doctor' },
  { key: 'admin', label: 'Admin Login', tabLabel: 'Admin', route: '/admin' },
  { key: 'pharmacist', label: 'Pharmacist Login', tabLabel: 'Pharmacy', route: '/pharmacy' },
  { key: 'ambulance', label: 'Ambulance Login', tabLabel: 'Ambulance', route: '/patient' },
];

const featureData = [
  {
    id: "patient",
    title: "Patient Module",
    icon: "🏥",
    items: ["Multilingual interface", "Mobile/Aadhaar registration", "Voice + text symptom input"],
    impact: { title: "Accessibility Index", value: "100%", type: "progress" }
  },
  {
    id: "triage",
    title: "Smart Triage",
    icon: "🤖",
    items: ["AI-based symptom analysis", "Auto doctor assignment", "Priority queue for emergency"],
    impact: { title: "Wait Time Reduced By", value: "40%", type: "counter" }
  },
  {
    id: "doctor",
    title: "Doctor Dashboard",
    icon: "👨‍⚕️",
    items: ["Assigned patients list", "Video/chat consultation", "AI-generated prescription"],
    impact: { title: "System Workflow", value: "Live", type: "pulse" }
  },
  {
    id: "ehr",
    title: "EHR System",
    icon: "📂",
    items: ["Centralized records", "Demographics + history", "Lab + imaging data"],
    impact: { title: "Data Synchronization", value: "100%", type: "progress" }
  }
];

export default function PortalLoginPage() {
  const [searchParams] = useSearchParams();
  const [activeRole, setActiveRole] = useState('doctor');
  const [showPassword, setShowPassword] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);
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
                        onClick={() => navigate(currentRole?.route ?? '/home')}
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
                            <span role="img" aria-label="voice">
                              🎙️
                            </span>{' '}
                            Voice Input
                          </button>
                          <div className="portal-file-upload">
                            <label>
                              <span role="img" aria-label="upload">
                                📄
                              </span>{' '}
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
        {/* STICKY NOTES SECTION - PROBLEMS */}
        <section className="portal-extended-section sticky-section portal-load" style={{ '--from-y': '40px', '--dur': '0.8s', '--delay': '0.7s' }}>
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
        <section className="portal-extended-section showcase-section portal-load" style={{ '--from-y': '40px', '--dur': '0.8s', '--delay': '0.8s' }}>
          <h2 className="section-title">How MESYS Solves This</h2>
          <div className="showcase-container">
            <div className="showcase-tabs">
              {featureData.map((feat, idx) => (
                <button 
                  key={feat.id} 
                  className={`showcase-tab ${activeFeature === idx ? 'active' : ''}`}
                  onClick={() => setActiveFeature(idx)}
                >
                  <span className="sc-icon">{feat.icon}</span>
                  <span className="sc-title">{feat.title}</span>
                </button>
              ))}
            </div>
            <div className="showcase-panel">
               <div className="feature-panel" key={activeFeature}>
                  <div className="fp-floating-ui">
                     {featureData[activeFeature].items.map((item, i) => (
                       <div key={i} className="fp-card" style={{'--i': i}}>
                          <span className="fp-check">✔</span> {item}
                       </div>
                     ))}
                  </div>
                  <div className="fp-impact">
                     <h4>{featureData[activeFeature].impact.title}</h4>
                     
                     {featureData[activeFeature].impact.type === 'progress' && (
                        <div className="fp-progress-container">
                          <div className="fp-progress-bar">
                            <div className="fp-progress-fill" style={{width: featureData[activeFeature].impact.value}}></div>
                          </div>
                          <span className="fp-val">{featureData[activeFeature].impact.value}</span>
                        </div>
                     )}
                     
                     {featureData[activeFeature].impact.type === 'pulse' && (
                        <div className="fp-pulse-indicator">
                          <span className="active-dot"></span> {featureData[activeFeature].impact.value}
                        </div>
                     )}
                     
                     {featureData[activeFeature].impact.type === 'counter' && (
                        <div className="fp-counter-text">
                          <span className="count-anim"></span> {featureData[activeFeature].impact.value} Faster
                        </div>
                     )}
                  </div>
               </div>
            </div>
          </div>
        </section>

        {/* RURAL SCENARIOS SECTION */}
        <section className="portal-extended-section rural-scenario-section portal-load" style={{ '--from-y': '40px', '--dur': '0.8s', '--delay': '0.9s' }}>
          <h2 className="section-title">Built for Rural India 🇮🇳</h2>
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
                     <span style={{fontSize: '40px'}}>💬</span>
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
             <div className="timeline">
                <div className="timeline-step">
                   <div className="ts-icon">👤</div>
                   <p>Patient</p>
                </div>
                <div className="timeline-step">
                   <div className="ts-icon">🤖</div>
                   <p>AI Analysis</p>
                </div>
                <div className="timeline-step">
                   <div className="ts-icon">👨‍⚕️</div>
                   <p>Doctor</p>
                </div>
                <div className="timeline-step">
                   <div className="ts-icon">💊</div>
                   <p>Pharmacy</p>
                </div>
                <div className="timeline-step">
                   <div className="ts-icon">❤️</div>
                   <p>Recovery</p>
                </div>
             </div>
          </div>
        </section>

        {/* REAL IMPACT SECTION */}
        <section className="portal-extended-section impact-stats-section portal-load" style={{ '--from-y': '40px', '--dur': '0.8s', '--delay': '1.1s' }}>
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

      <footer className="portal-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <img src="/logo.png" className="logo-img login-logo" alt="MESYS Health" style={{ filter: 'brightness(0) invert(1)' }}/>
            <p>Empowering Rural Healthcare</p>
          </div>
          <div className="footer-links">
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
            <a href="#privacy">Privacy</a>
          </div>
          <div className="footer-social">
            <span role="img" aria-label="facebook">📘</span>
            <span role="img" aria-label="twitter">🐦</span>
            <span role="img" aria-label="linkedin">🔗</span>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} MESYS Healthcare. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
