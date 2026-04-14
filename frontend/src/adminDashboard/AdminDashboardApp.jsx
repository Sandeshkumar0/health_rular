import { useEffect, useMemo, useRef, useState } from 'react';
import AdminAIAssistantPanel from './components/AdminAIAssistantPanel';
import AdminSosAlertsSection from './components/AdminSosAlertsSection';
import AdminOperationsSection from './components/AdminOperationsSection';
import {
  ADMIN_BILLING_INSURANCE,
  ADMIN_DEPARTMENTS,
  ADMIN_DOCTOR_PERFORMANCE,
  ADMIN_DOCTOR_STAFF,
  ADMIN_PATIENT_FLOW,
  ADMIN_PATIENT_SATISFACTION,
} from './data/adminOperationsMockData';
import MesysLogo from '../components/common/MesysLogo';
import LucideIcon from '../components/common/LucideIcon';
import './adminDashboard.css';
import './adminExtensions.css';

// Sidebar modules mirror operational domains so admins can pivot quickly
// across patient, doctor, pharmacy, compliance, and risk views.
const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
  { id: 'operations', label: 'Operations + AI', icon: 'sparkles' },
  { id: 'patients', label: 'Patients', icon: 'users' },
  { id: 'doctors', label: 'Doctors', icon: 'stethoscope' },
  { id: 'pharmacies', label: 'Pharmacies', icon: 'pill' },
  { id: 'reports', label: 'Reports', icon: 'file-text' },
  { id: 'alerts', label: 'Alerts', icon: 'alert-triangle' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

// KPI cards summarize top-level platform health at a glance.
const SUMMARY_CARDS = [
  { label: 'Total Patients', value: '4,268', delta: '+6.4% this month' },
  { label: 'Active Doctors', value: '126', delta: '88% on-duty today' },
  { label: 'Registered Pharmacies', value: '212', delta: '18 added this quarter' },
  { label: 'Daily Consultations', value: '942', delta: 'Average across 24h' },
];

// Display datasets are intentionally static for MVP mode and can later be
// replaced by backend APIs without changing the UI composition.
const PATIENT_SNAPSHOT = [
  {
    id: 'PT-23041',
    name: 'Rahul Sharma',
    region: 'Bhubaneswar',
    symptom: 'Chest pain',
    prescription: 'Aspirin 75mg',
    history: 'Cardiac review due',
    disease: 'Hypertension',
    daysAgo: 0,
  },
  {
    id: 'PT-23042',
    name: 'Priya Verma',
    region: 'Cuttack',
    symptom: 'Fatigue',
    prescription: 'Iron + Folic Acid',
    history: 'Anemia follow-up',
    disease: 'Anemia',
    daysAgo: 2,
  },
  {
    id: 'PT-23043',
    name: 'Arun Das',
    region: 'Puri',
    symptom: 'Breathlessness',
    prescription: 'Salbutamol Inhaler',
    history: 'Respiratory care',
    disease: 'Asthma',
    daysAgo: 6,
  },
  {
    id: 'PT-23044',
    name: 'Mina Devi',
    region: 'Balasore',
    symptom: 'Headache',
    prescription: 'Amlodipine 5mg',
    history: 'BP monitoring',
    disease: 'Hypertension',
    daysAgo: 11,
  },
];

const DOCTOR_NOTES = [
  {
    id: 'DOC-01',
    doctor: 'Dr. A. Sharma',
    interaction: 'Tele-consult completed for Rahul Sharma',
    note: 'Needs ECG in 48 hours',
    region: 'Bhubaneswar',
    disease: 'Hypertension',
    daysAgo: 0,
  },
  {
    id: 'DOC-02',
    doctor: 'Dr. B. Mehta',
    interaction: 'Follow-up for Priya Verma',
    note: 'Continue iron for 14 days',
    region: 'Cuttack',
    disease: 'Anemia',
    daysAgo: 3,
  },
  {
    id: 'DOC-03',
    doctor: 'Dr. S. Patel',
    interaction: 'Rural asthma camp review',
    note: '2 severe triggers identified',
    region: 'Puri',
    disease: 'Asthma',
    daysAgo: 8,
  },
];

const PHARMACY_TRENDS = [
  { medicine: 'Paracetamol 500mg', usage: 684, refillStatus: 'Healthy' },
  { medicine: 'Aspirin 75mg', usage: 438, refillStatus: 'Watch' },
  { medicine: 'ORS Sachet', usage: 522, refillStatus: 'Healthy' },
  { medicine: 'Ferrous Sulphate', usage: 392, refillStatus: 'Low stock' },
];

const ACTIVITY_FEED = [
  { type: 'Patient Activity', text: 'Rahul Sharma updated symptoms from home app', time: '15 min ago', daysAgo: 0, disease: 'Hypertension', region: 'Bhubaneswar' },
  { type: 'Prescription Upload', text: 'Dr. A. Sharma uploaded prescription RX-693024', time: '31 min ago', daysAgo: 0, disease: 'Hypertension', region: 'Bhubaneswar' },
  { type: 'Doctor Interaction', text: 'Dr. B. Mehta completed 6 consultations today', time: '1 hr ago', daysAgo: 0, disease: 'Anemia', region: 'Cuttack' },
  { type: 'Patient Activity', text: 'Mina Devi scheduled lab report review', time: 'Yesterday', daysAgo: 1, disease: 'Hypertension', region: 'Balasore' },
  { type: 'Prescription Upload', text: 'Asthma treatment refill request raised', time: '2 days ago', daysAgo: 2, disease: 'Asthma', region: 'Puri' },
];

const ALERTS = [
  { id: 'AL-01', title: 'High-Risk Case', description: 'Two stage-2 hypertension patients missed follow-up.', level: 'high', daysAgo: 0, disease: 'Hypertension', region: 'Bhubaneswar' },
  { id: 'AL-02', title: 'Missed Medication', description: '14 patients skipped iron therapy for 2+ days.', level: 'medium', daysAgo: 1, disease: 'Anemia', region: 'Cuttack' },
  { id: 'AL-03', title: 'Cold Chain Warning', description: 'Vaccine box connectivity issue in one pharmacy.', level: 'medium', daysAgo: 5, disease: 'Viral Fever', region: 'Puri' },
];

const RURAL_INSIGHTS = [
  {
    title: 'Low Awareness Regions',
    points: ['Khandagiri cluster: 38% screening participation', 'Niali belt: maternal checkup drop of 12%'],
  },
  {
    title: 'Frequent Health Issues',
    points: ['Hypertension cases up 9% month-on-month', 'Anemia remains top issue in women 18-45'],
  },
  {
    title: 'Connectivity Stats',
    points: ['11 villages with low telemedicine signal', 'Average sync delay reduced to 8 minutes'],
  },
];

// Shared date filter mapping used across patient/doctor/activity/alert pipelines.
const DAYS_FILTER = {
  today: 0,
  week: 7,
  month: 30,
  all: Infinity,
};

const CHART_SCRIPT_ID = 'admin-chartjs-cdn';

function matchesSearch(text, query) {
  if (!query) return true;
  return text.toLowerCase().includes(query.toLowerCase());
}

function withinDayFilter(daysAgo, activeRange) {
  const maxDays = DAYS_FILTER[activeRange] ?? Infinity;
  return daysAgo <= maxDays;
}

export default function AdminDashboardApp({ onLogout }) {
  // View state + filter state together define current "operational lens".
  const [activeSection, setActiveSection] = useState('dashboard');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('week');
  const [diseaseFilter, setDiseaseFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');
  const [language, setLanguage] = useState('EN');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const lineChartRef = useRef(null);
  const barChartRef = useRef(null);
  const pieChartRef = useRef(null);
  const chartInstancesRef = useRef([]);
  const profileMenuRef = useRef(null);

  // Filter facets are derived from patient dataset to keep options contextual.
  const regions = useMemo(() => ['all', ...new Set(PATIENT_SNAPSHOT.map((entry) => entry.region))], []);
  const diseases = useMemo(() => ['all', ...new Set(PATIENT_SNAPSHOT.map((entry) => entry.disease))], []);

  // Unified filtering strategy keeps cross-module metrics consistent.
  const filteredPatients = useMemo(
    () =>
      PATIENT_SNAPSHOT.filter((item) => {
        const diseaseMatch = diseaseFilter === 'all' || item.disease === diseaseFilter;
        const regionMatch = regionFilter === 'all' || item.region === regionFilter;
        const dayMatch = withinDayFilter(item.daysAgo, dateFilter);
        const searchMatch = matchesSearch(`${item.name} ${item.id} ${item.symptom}`, search);
        return diseaseMatch && regionMatch && dayMatch && searchMatch;
      }),
    [dateFilter, diseaseFilter, regionFilter, search],
  );

  const filteredDoctors = useMemo(
    () =>
      DOCTOR_NOTES.filter((item) => {
        const diseaseMatch = diseaseFilter === 'all' || item.disease === diseaseFilter;
        const regionMatch = regionFilter === 'all' || item.region === regionFilter;
        const dayMatch = withinDayFilter(item.daysAgo, dateFilter);
        const searchMatch = matchesSearch(`${item.doctor} ${item.note} ${item.interaction}`, search);
        return diseaseMatch && regionMatch && dayMatch && searchMatch;
      }),
    [dateFilter, diseaseFilter, regionFilter, search],
  );

  const filteredActivity = useMemo(
    () =>
      ACTIVITY_FEED.filter((item) => {
        const diseaseMatch = diseaseFilter === 'all' || item.disease === diseaseFilter;
        const regionMatch = regionFilter === 'all' || item.region === regionFilter;
        const dayMatch = withinDayFilter(item.daysAgo, dateFilter);
        const searchMatch = matchesSearch(`${item.type} ${item.text}`, search);
        return diseaseMatch && regionMatch && dayMatch && searchMatch;
      }),
    [dateFilter, diseaseFilter, regionFilter, search],
  );

  const filteredAlerts = useMemo(
    () =>
      ALERTS.filter((item) => {
        const diseaseMatch = diseaseFilter === 'all' || item.disease === diseaseFilter;
        const regionMatch = regionFilter === 'all' || item.region === regionFilter;
        const dayMatch = withinDayFilter(item.daysAgo, dateFilter);
        const searchMatch = matchesSearch(`${item.title} ${item.description}`, search);
        return diseaseMatch && regionMatch && dayMatch && searchMatch;
      }),
    [dateFilter, diseaseFilter, regionFilter, search],
  );

  const adminAssistantContext = useMemo(
    () => ({
      patients: filteredPatients,
      doctorNotes: filteredDoctors,
      activity: filteredActivity,
      alerts: filteredAlerts,
      doctors: ADMIN_DOCTOR_STAFF,
      departments: ADMIN_DEPARTMENTS,
      patientFlow: ADMIN_PATIENT_FLOW,
      performance: ADMIN_DOCTOR_PERFORMANCE,
      satisfaction: ADMIN_PATIENT_SATISFACTION,
      billing: ADMIN_BILLING_INSURANCE,
    }),
    [filteredActivity, filteredAlerts, filteredDoctors, filteredPatients],
  );

  useEffect(() => {
    if (activeSection !== 'dashboard') return undefined;

    const loadChartScript = () =>
      new Promise((resolve, reject) => {
        if (window.Chart) {
          // Reuse existing runtime if another module already loaded Chart.js.
          resolve(window.Chart);
          return;
        }

        const existingScript = document.getElementById(CHART_SCRIPT_ID);
        if (existingScript) {
          existingScript.addEventListener('load', () => resolve(window.Chart), { once: true });
          existingScript.addEventListener('error', () => reject(new Error('Chart.js failed to load')), { once: true });
          return;
        }

        const script = document.createElement('script');
        script.id = CHART_SCRIPT_ID;
        script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js';
        script.async = true;
        script.onload = () => resolve(window.Chart);
        script.onerror = () => reject(new Error('Chart.js failed to load'));
        document.body.appendChild(script);
      });

    const clearCharts = () => {
      // Always destroy chart instances to prevent memory leaks on tab switches.
      chartInstancesRef.current.forEach((chart) => chart?.destroy?.());
      chartInstancesRef.current = [];
    };

    const initializeCharts = async () => {
      try {
        const Chart = await loadChartScript();
        if (!lineChartRef.current || !barChartRef.current || !pieChartRef.current) return;
        clearCharts();

        // Trend line highlights utilization trajectory (visit load over time).
        const lineChart = new Chart(lineChartRef.current, {
          type: 'line',
          data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [
              {
                label: 'Patient Visits',
                data: [540, 612, 700, 755, 822, 910],
                borderColor: '#1b66c8',
                backgroundColor: 'rgba(27, 102, 200, 0.14)',
                fill: true,
                tension: 0.38,
                pointRadius: 3,
                pointHoverRadius: 4,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              y: { ticks: { color: '#5d7191' }, grid: { color: 'rgba(192, 210, 235, 0.4)' } },
              x: { ticks: { color: '#5d7191' }, grid: { display: false } },
            },
          },
        });

        const barChart = new Chart(barChartRef.current, {
          type: 'bar',
          data: {
            labels: ['Hypertension', 'Anemia', 'Viral Fever', 'Asthma', 'Diabetes'],
            datasets: [
              {
                label: 'Cases',
                data: [320, 280, 230, 174, 148],
                backgroundColor: ['#1b66c8', '#2f8fdd', '#5da7e8', '#88bdf0', '#aed2f5'],
                borderRadius: 8,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              y: { ticks: { color: '#5d7191' }, grid: { color: 'rgba(192, 210, 235, 0.4)' } },
              x: { ticks: { color: '#5d7191' }, grid: { display: false } },
            },
          },
        });

        // Pie chart gives immediate distribution context for operational capacity.
        const pieChart = new Chart(pieChartRef.current, {
          type: 'pie',
          data: {
            labels: ['Patients', 'Doctors', 'Pharmacies'],
            datasets: [
              {
                data: [4268, 126, 212],
                backgroundColor: ['#1b66c8', '#2aa887', '#7db4eb'],
                borderWidth: 0,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom',
                labels: { color: '#39587f', usePointStyle: true, boxWidth: 8 },
              },
            },
          },
        });

        chartInstancesRef.current = [lineChart, barChart, pieChart];
      } catch (error) {
        // Non-blocking failure path: dashboard remains usable without charts.
        setToastMessage('Charts could not load. Please check internet once.');
      }
    };

    initializeCharts();
    return () => clearCharts();
  }, [activeSection]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(''), 2200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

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

  const handleExport = () => {
    // UI-only placeholder; backend export endpoint can be wired later.
    setToastMessage('Report export prepared (UI-only for MVP).');
  };

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'EN' ? 'HI' : 'EN'));
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <MesysLogo size="sm" className="admin-sidebar__logo" />
        </div>
        <nav className="admin-sidebar__nav" aria-label="Admin menu">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-sidebar__item ${activeSection === item.id ? 'is-active' : ''}`}
              onClick={() => setActiveSection(item.id)}
            >
              <LucideIcon name={item.icon} className="admin-sidebar__icon" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="admin-main-wrap">
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <h1>Admin Panel</h1>
            <p>Rural Healthcare Command Center</p>
          </div>
          <div className="admin-topbar__right">
            <div className={`admin-network ${isOnline ? 'is-online' : 'is-offline'}`}>
              <LucideIcon name={isOnline ? 'wifi' : 'wifi-off'} className="admin-chip-icon" />
              <span>{isOnline ? 'Online' : 'Offline'}</span>
            </div>
            <button className="admin-chip-btn" type="button" onClick={toggleLanguage}>
              <LucideIcon name="globe" className="admin-chip-icon" />
              {language}
            </button>
            <div className="admin-profile-wrapper" ref={profileMenuRef}>
              <button
                className="admin-user__avatar admin-user__avatar--button"
                type="button"
                aria-label="Open admin profile menu"
                onClick={() => setShowProfileMenu((prev) => !prev)}
              >
                AK
              </button>
              {showProfileMenu ? (
                <div className="admin-profile-dropdown">
                  <button type="button">Profile</button>
                  <button type="button">Settings</button>
                  {onLogout ? <button type="button" onClick={onLogout}>Logout</button> : null}
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <main className="admin-main">
          <section className="admin-hero">
            <h2>Healthcare Operations Overview</h2>
            <p>Track usage, risk signals, and rural service coverage from one dashboard.</p>
          </section>

          <section className="admin-controls" aria-label="Search and filters">
            <div className="admin-search">
              <LucideIcon name="search" className="admin-control-icon" />
              <input
                type="text"
                placeholder="Search patients, doctors, IDs..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="admin-filter-group">
              <label htmlFor="filter-date">Date</label>
              <select id="filter-date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)}>
                <option value="today">Today</option>
                <option value="week">Last 7 days</option>
                <option value="month">Last 30 days</option>
                <option value="all">All</option>
              </select>
            </div>
            <div className="admin-filter-group">
              <label htmlFor="filter-disease">Disease</label>
              <select id="filter-disease" value={diseaseFilter} onChange={(event) => setDiseaseFilter(event.target.value)}>
                {diseases.map((disease) => (
                  <option key={disease} value={disease}>
                    {disease === 'all' ? 'All diseases' : disease}
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-filter-group">
              <label htmlFor="filter-region">Region</label>
              <select id="filter-region" value={regionFilter} onChange={(event) => setRegionFilter(event.target.value)}>
                {regions.map((region) => (
                  <option key={region} value={region}>
                    {region === 'all' ? 'All regions' : region}
                  </option>
                ))}
              </select>
            </div>
            <button type="button" className="admin-export-btn" onClick={handleExport}>
              <LucideIcon name="download" className="admin-chip-icon" />
              Export Report
            </button>
          </section>

          {activeSection === 'dashboard' ? (
            <>
              <section className="admin-summary-grid" aria-label="Summary cards">
                {SUMMARY_CARDS.map((card) => (
                  <article key={card.label} className="admin-summary-card">
                    <p className="admin-summary-card__label">{card.label}</p>
                    <h3>{card.value}</h3>
                    <span>{card.delta}</span>
                  </article>
                ))}
              </section>

              <section className="admin-chart-grid" aria-label="Data visualizations">
                <article className="admin-card">
                  <div className="admin-card__header">
                    <h3>Patient Visits Over Time</h3>
                  </div>
                  <div className="admin-chart-wrap">
                    <canvas ref={lineChartRef} aria-label="Line chart of patient visits"></canvas>
                  </div>
                </article>

                <article className="admin-card">
                  <div className="admin-card__header">
                    <h3>Most Common Diseases</h3>
                  </div>
                  <div className="admin-chart-wrap">
                    <canvas ref={barChartRef} aria-label="Bar chart of diseases"></canvas>
                  </div>
                </article>

                <article className="admin-card">
                  <div className="admin-card__header">
                    <h3>Patients vs Doctors vs Pharmacies</h3>
                  </div>
                  <div className="admin-chart-wrap admin-chart-wrap--pie">
                    <canvas ref={pieChartRef} aria-label="Pie chart of system distribution"></canvas>
                  </div>
                </article>
              </section>

              <section className="admin-two-col">
                <AdminSosAlertsSection compact />

                <article className="admin-card">
                  <div className="admin-card__header">
                    <h3>Recent Activity</h3>
                    <span className="admin-badge">{filteredActivity.length} updates</span>
                  </div>
                  <ul className="admin-feed-list">
                    {filteredActivity.map((item) => (
                      <li key={`${item.type}-${item.text}`}>
                        <strong>{item.type}</strong>
                        <p>{item.text}</p>
                        <span>{item.time}</span>
                      </li>
                    ))}
                  </ul>
                </article>

                <article className="admin-card">
                  <div className="admin-card__header">
                    <h3>Alerts Panel</h3>
                    <span className="admin-badge admin-badge--danger">Needs Action</span>
                  </div>
                  <ul className="admin-alert-list">
                    {filteredAlerts.map((alert) => (
                      <li key={alert.id} className={`admin-alert-item level-${alert.level}`}>
                        <h4>{alert.title}</h4>
                        <p>{alert.description}</p>
                      </li>
                    ))}
                  </ul>
                </article>
              </section>

              <section className="admin-card">
                <div className="admin-card__header">
                  <h3>Rural Insights</h3>
                </div>
                <div className="admin-insight-grid">
                  {RURAL_INSIGHTS.map((insight) => (
                    <article key={insight.title} className="admin-insight-card">
                      <h4>{insight.title}</h4>
                      <ul>
                        {insight.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </section>

              <section className="admin-data-grid">
                <article className="admin-card">
                  <div className="admin-card__header">
                    <h3>Patient Data (Display)</h3>
                  </div>
                  <div className="admin-table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Symptoms</th>
                          <th>Prescription</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPatients.map((patient) => (
                          <tr key={patient.id}>
                            <td>{patient.name}</td>
                            <td>{patient.symptom}</td>
                            <td>{patient.prescription}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </article>

                <article className="admin-card">
                  <div className="admin-card__header">
                    <h3>Doctor Data (Display)</h3>
                  </div>
                  <ul className="admin-note-list">
                    {filteredDoctors.map((doctor) => (
                      <li key={doctor.id}>
                        <strong>{doctor.doctor}</strong>
                        <p>{doctor.interaction}</p>
                        <span>{doctor.note}</span>
                      </li>
                    ))}
                  </ul>
                </article>

                <article className="admin-card">
                  <div className="admin-card__header">
                    <h3>Pharmacy Usage Trends</h3>
                  </div>
                  <ul className="admin-trend-list">
                    {PHARMACY_TRENDS.map((item) => (
                      <li key={item.medicine}>
                        <div>
                          <strong>{item.medicine}</strong>
                          <p>{item.usage} dispenses this month</p>
                        </div>
                        <span className={`admin-stock-tag ${item.refillStatus === 'Low stock' ? 'is-low' : ''}`}>
                          {item.refillStatus}
                        </span>
                      </li>
                    ))}
                  </ul>
                </article>
              </section>
            </>
          ) : null}

          {activeSection === 'operations' ? <AdminOperationsSection /> : null}

          {activeSection === 'patients' ? (
            <section className="admin-card">
              <div className="admin-card__header">
                <h3>Patients Module</h3>
                <span className="admin-badge">{filteredPatients.length} records</span>
              </div>
              <div className="admin-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Patient ID</th>
                      <th>Name</th>
                      <th>Symptom</th>
                      <th>Prescription</th>
                      <th>History</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPatients.map((patient) => (
                      <tr key={patient.id}>
                        <td>{patient.id}</td>
                        <td>{patient.name}</td>
                        <td>{patient.symptom}</td>
                        <td>{patient.prescription}</td>
                        <td>{patient.history}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {activeSection === 'doctors' ? (
            <section className="admin-card">
              <div className="admin-card__header">
                <h3>Doctors Module</h3>
                <span className="admin-badge">{filteredDoctors.length} interactions</span>
              </div>
              <ul className="admin-note-list">
                {filteredDoctors.map((doctor) => (
                  <li key={doctor.id}>
                    <strong>{doctor.doctor}</strong>
                    <p>{doctor.interaction}</p>
                    <span>{doctor.note}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {activeSection === 'pharmacies' ? (
            <section className="admin-card">
              <div className="admin-card__header">
                <h3>Pharmacies Module</h3>
                <span className="admin-badge">{PHARMACY_TRENDS.length} tracked medicines</span>
              </div>
              <ul className="admin-trend-list">
                {PHARMACY_TRENDS.map((item) => (
                  <li key={item.medicine}>
                    <div>
                      <strong>{item.medicine}</strong>
                      <p>{item.usage} dispenses this month</p>
                    </div>
                    <span className={`admin-stock-tag ${item.refillStatus === 'Low stock' ? 'is-low' : ''}`}>
                      {item.refillStatus}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {activeSection === 'reports' ? (
            <section className="admin-card admin-empty-module">
              <LucideIcon name="file-text" className="admin-empty-icon" />
              <h3>Reports Module</h3>
              <p>Export and compliance report center is ready in MVP UI mode.</p>
            </section>
          ) : null}

          {activeSection === 'alerts' ? (
            <>
              <AdminSosAlertsSection />
              <section className="admin-card">
                <div className="admin-card__header">
                  <h3>Alerts Module</h3>
                  <span className="admin-badge admin-badge--danger">{filteredAlerts.length} active</span>
                </div>
                <ul className="admin-alert-list">
                  {filteredAlerts.map((alert) => (
                    <li key={alert.id} className={`admin-alert-item level-${alert.level}`}>
                      <h4>{alert.title}</h4>
                      <p>{alert.description}</p>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          ) : null}

          {activeSection === 'settings' ? (
            <section className="admin-card admin-empty-module">
              <LucideIcon name="settings" className="admin-empty-icon" />
              <h3>Settings Module</h3>
              <p>Language, notification and region preferences can be configured here.</p>
            </section>
          ) : null}
        </main>
      </div>

      {toastMessage ? <div className="admin-toast">{toastMessage}</div> : null}
      <AdminAIAssistantPanel contextData={adminAssistantContext} />
    </div>
  );
}
