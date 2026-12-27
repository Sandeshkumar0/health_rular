import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Droplets,
  FolderOpen,
  Gauge,
  HeartPulse,
  Phone,
  Pill,
  Thermometer,
  User,
  Wind,
} from 'lucide-react';
import {
  createDummyPrescriptionRequest,
  getPharmacyName,
} from '../../shared/pharmacyService';
import { usePatientData } from '../../shared/usePatientData';
import { downloadClinicalReportPdf } from '../../shared/pdfUtils';
import MesysLogo from '../components/common/MesysLogo';
import StatusDot from '../components/common/StatusDot';
import { bmiStatus, bpStatus, hrStatus, spo2Status } from '../utils/helpers';
import PatientSosEmergencyCard from '../components/sos/PatientSosEmergencyCard';

function TrendArrow({ direction }) {
  if (direction === 'up') {
    return (
      <span className="trend-pill trend-pill-up">
        <ArrowUpRight size={13} />
      </span>
    );
  }

  if (direction === 'down') {
    return (
      <span className="trend-pill trend-pill-down">
        <ArrowDownRight size={13} />
      </span>
    );
  }

  return <span className="trend-pill trend-pill-flat">-</span>;
}

function getTrendDirection(current, previous) {
  if (previous === null || previous === undefined) return 'flat';
  if (Number(current) > Number(previous)) return 'up';
  if (Number(current) < Number(previous)) return 'down';
  return 'flat';
}

export default function DashboardPage({ setActive }) {
  const { data, updateData } = usePatientData();
  const {
    patient,
    records,
    vitalsHistory,
    appointments,
    patientLocation,
    prescriptionRequests = [],
    pharmacies = [],
  } = data;
  const [locationInput, setLocationInput] = useState(patientLocation || '');
  const [actionToast, setActionToast] = useState('');

  useEffect(() => {
    setLocationInput(patientLocation || '');
  }, [patientLocation]);

  const latest = vitalsHistory[0];
  const previous = vitalsHistory[1];
  const latestRequest = useMemo(() => {
    const myRequests = prescriptionRequests
      .filter((item) => String(item.patientId) === String(patient.id))
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt || 0).getTime() -
          new Date(a.updatedAt || a.createdAt || 0).getTime(),
      );
    return myRequests[0] || null;
  }, [patient.id, prescriptionRequests]);

  if (!latest) {
    return (
      <section className="card">
        <h2>{patient.name}</h2>
        <p>No vitals have been recorded for this patient.</p>
        <button className="btn btn-primary" onClick={() => setActive('vitals')}>Record vitals</button>
        <PatientSosEmergencyCard />
      </section>
    );
  }

  const bmi = latest.bmi;
  const [bmiClass, bmiLabel] = bmiStatus(bmi);
  const bmiPercent = Math.max(18, Math.min(100, (Number(bmi) / 34) * 100));

  const activePharmacyName = latestRequest
    ? getPharmacyName(latestRequest.acceptedPharmacyId || latestRequest.currentPharmacyId, pharmacies)
    : '';

  const showActionToast = (message) => {
    setActionToast(message);
    setTimeout(() => setActionToast(''), 2400);
  };

  const savePatientLocation = () => {
    const value = locationInput.trim();
    if (!value) return;
    updateData((current) => ({
      ...current,
      patientLocation: value,
    }));
    showActionToast('Location updated for pharmacy matching.');
  };

  const openRecord = () => {
    setActive('records');
  };

  const downloadRecordSummary = (record) => {
    const content = [
      `Patient: ${patient.name}`,
      `Diagnosis: ${record.diagnosis}`,
      `Symptoms: ${record.symptoms}`,
      `Medicines: ${record.medicines}`,
      `Doctor: ${record.doctor}`,
      `Date: ${record.date}`,
    ];
    downloadClinicalReportPdf({
      fileName: `record-${record.id}.pdf`,
      title: 'Patient Record Summary',
      lines: content,
      patientName: patient.name,
      doctorName: record.doctor || 'MESYS Doctor',
      reportDate: record.date,
    });
    showActionToast('Record downloaded.');
  };

  const generateDummyRequest = () => {
    const sourceRecord = records[0];
    const medicines = sourceRecord?.medicines
      ? sourceRecord.medicines.split(',').map((item) => item.trim()).filter(Boolean)
      : ['Paracetamol 500mg', 'Pantoprazole 40mg', 'Aspirin 75mg'];
    createDummyPrescriptionRequest({
      patientId: patient.id,
      patientName: patient.name,
      patientLocation: patientLocation || patient.city,
      medicines,
      prescriptionFile: `doctor-prescription-${Date.now()}.pdf`,
    });
    showActionToast('Demo prescription sent to nearby pharmacies.');
  };

  const vitals = [
    {
      name: 'Heart Rate',
      val: latest.hr,
      unit: 'bpm',
      s: hrStatus(latest.hr)[0],
      trend: getTrendDirection(latest.hr, previous?.hr),
      Icon: HeartPulse,
    },
    {
      name: 'Blood Pressure',
      val: `${latest.sbp}/${latest.dbp}`,
      unit: 'mmHg',
      s: bpStatus(latest.sbp)[0],
      trend: getTrendDirection(latest.sbp, previous?.sbp),
      Icon: Activity,
    },
    {
      name: 'Temperature',
      val: latest.temp,
      unit: 'F',
      s: latest.temp >= 99 ? 'high' : 'normal',
      trend: getTrendDirection(latest.temp, previous?.temp),
      Icon: Thermometer,
    },
    {
      name: 'SpO2',
      val: latest.spo2,
      unit: '%',
      s: spo2Status(latest.spo2)[0],
      trend: getTrendDirection(latest.spo2, previous?.spo2),
      Icon: Wind,
    },
  ];

  return (
    <div className="page">
      {/* ====== PREMIUM PROFILE HERO ====== */}
      <div className="profile-hero">
        <div className="profile-avatar-premium">{patient.name.split(' ').map((chunk) => chunk[0]).join('')}</div>
        <div className="profile-info" style={{ flex: 1 }}>
          <h2>{patient.name}</h2>
          <p>
            Patient ID: <span className="font-semibold">{patient.id}</span> - <span className="font-semibold">{patient.city}</span>
          </p>
          <div className="profile-chips-premium">
            <span className="profile-chip-premium">
              <User size={14} strokeWidth={2.2} />
              <span>Age <span className="chip-emphasis">{patient.age}</span></span>
            </span>
            <span className="profile-chip-premium">
              <User size={14} strokeWidth={2.2} />
              <span>{patient.gender}</span>
            </span>
            <span className="profile-chip-premium">
              <Droplets size={14} strokeWidth={2.2} />
              <span>Blood <span className="chip-emphasis">{patient.blood}</span></span>
            </span>
            <span className="profile-chip-premium">
              <Phone size={14} strokeWidth={2.2} />
              <span>{patient.phone}</span>
            </span>
          </div>
        </div>
      </div>

      {/* ====== PREMIUM STAT CARDS ====== */}
      <div className="grid-4 mb-16">
        <div className="stat-card-premium">
          <div className="stat-icon-premium" style={{ background: 'linear-gradient(135deg, #e5f1ff 0%, #d4e6fd 100%)' }}>
            <FolderOpen size={20} strokeWidth={1.8} />
          </div>
          <div className="stat-label">Medical Records</div>
          <div className="stat-value">{records.length}</div>
          <span className="stat-trend trend-ok">All reviewed</span>
        </div>

        <div className="stat-card-premium">
          <div className="stat-icon-premium" style={{ background: 'linear-gradient(135deg, #e6f6ff 0%, #d4f0ff 100%)' }}>
            <CalendarDays size={20} strokeWidth={1.8} />
          </div>
          <div className="stat-label">Appointments</div>
          <div className="stat-value">{appointments.length}</div>
          <span className="stat-trend trend-up">Tracked</span>
        </div>

        <div className="stat-card-premium">
          <div className="stat-icon-premium" style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #e3e8f6 100%)' }}>
            <Pill size={20} strokeWidth={1.8} />
          </div>
          <div className="stat-label">Active Medicines</div>
          <div className="stat-value">3</div>
          <span className="stat-trend trend-ok">On schedule</span>
        </div>

        <div className="stat-card-premium">
          <div className="stat-icon-premium" style={{ background: bmiClass === 'normal' ? 'linear-gradient(135deg, #e6f7f2 0%, #d4f0e8 100%)' : 'linear-gradient(135deg, #fdeef0 0%, #fde0e4 100%)' }}>
            <Gauge size={20} strokeWidth={1.8} />
          </div>
          <div className="stat-label">BMI</div>
          <div className="stat-value">{bmi}</div>
          <span className={`stat-trend ${bmiClass === 'normal' ? 'trend-up' : 'trend-down'}`}>{bmiLabel}</span>
          <div className="mini-gauge-premium">
            <div
              className={`mini-gauge-fill ${bmiClass === 'normal' ? 'is-normal' : bmiClass === 'low' ? 'is-low' : 'is-high'}`}
              style={{ width: `${bmiPercent}%` }}
            />
          </div>
        </div>
      </div>

      {actionToast ? <div className="alert-strip alert-info mb-16">{actionToast}</div> : null}

      <PatientSosEmergencyCard />

      {/* ====== LOCATION & PHARMACY INFO ====== */}
      <div className="grid-2 mb-16">
        <div className="card">
          <div className="card-title">Your Location (For Pharmacy Mapping)</div>
          <div className="form-group">
            <label className="form-label">City / Area</label>
            <input
              className="form-input"
              value={locationInput}
              onChange={(event) => setLocationInput(event.target.value)}
              placeholder="Enter city or area"
            />
          </div>
          <div className="record-actions mt-12">
            <button className="btn btn-primary btn-sm" onClick={savePatientLocation}>
              Save Location
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Prescription Pharmacy Status</div>
          {latestRequest ? (
            <>
              <div className="record-row">
                <span className="record-key">Prescription ID:</span>
                <span className="record-val">{latestRequest.prescriptionId}</span>
              </div>
              <div className="record-row">
                <span className="record-key">Status:</span>
                <span
                  className={`badge badge-${
                    latestRequest.status === 'accepted'
                      ? 'green'
                      : latestRequest.status === 'rejected'
                        ? 'red'
                        : 'amber'
                  }`}
                >
                  {latestRequest.status}
                </span>
              </div>
              <div className="record-row">
                <span className="record-key">Current Pharmacy:</span>
                <span className="record-val">{activePharmacyName || 'Not assigned'}</span>
              </div>
              <div className="record-actions mt-12">
                <button className="btn btn-outline btn-sm" onClick={() => setActive('pharmacies')}>
                  Open Pharmacy Compare
                </button>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-text">No prescription requests yet.</div>
              <div className="record-actions mt-12" style={{ justifyContent: 'center' }}>
                <button className="btn btn-primary btn-sm" onClick={generateDummyRequest}>
                  Generate Dummy Prescription
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      {/* ====== VITALS & APPOINTMENTS ====== */}
      <div className="grid-2 mb-16">
        <div>
          <div className="sec-hdr">
            <div>
              <div className="sec-title">Latest Vitals</div>
              <div className="sec-sub">Updated {latest.date}</div>
            </div>
            <button className="sec-action" onClick={() => setActive('vitals')}>
              Update
            </button>
          </div>

          <div className="card-premium">
            <div className="grid-2 gap-12" style={{ gap: 10 }}>
              {vitals.map((item) => (
                <div key={item.name} className="vital-card-premium">
                  <item.Icon className="vital-watermark-premium" size={56} strokeWidth={1.1} />
                  <div className="vital-head-premium">
                    <div className="vital-name-premium">{item.name}</div>
                    <TrendArrow direction={item.trend} />
                  </div>
                  <div className="vital-values-premium">
                    <span className="vital-val-premium">{item.val}</span>
                    <span className="vital-unit-premium">{item.unit}</span>
                  </div>
                  <StatusDot type={item.s} />
                  <div className="vitals-bar-premium">
                    <div className="vitals-fill" style={{ width: '72%' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="sec-hdr">
            <div>
              <div className="sec-title">Upcoming Appointments</div>
            </div>
            <button className="sec-action" onClick={() => setActive('appointments')}>
              View all
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {appointments
              .filter((item) => item.status !== 'completed')
              .slice(0, 2)
              .map((item) => (
                <div key={item.id} className="appt-card-premium">
                  <div className="appt-badge-corner">
                    <span className={`badge-premium badge-premium-${item.status === 'accepted' ? 'green' : 'amber'}`}>
                      {item.status === 'accepted' ? 'Confirmed' : 'Pending'}
                    </span>
                  </div>

                  <div className="appt-cal-premium">
                    <div className="appt-cal-top">{item.month}</div>
                    <div className="appt-cal-day">{item.date}</div>
                    <div className="appt-cal-mo">2026</div>
                  </div>

                  <div className="appt-body-premium">
                    <div className="appt-head-premium">
                      <div className="appt-doc-wrap-premium">
                        <div className="appt-doc-avatar-premium">
                          {item.doctor
                            .replace('Dr. ', '')
                            .split(' ')
                            .slice(0, 2)
                            .map((part) => part[0])
                            .join('')}
                        </div>
                        <div>
                          <div className="appt-doc-premium">{item.doctor}</div>
                          <div className="appt-spec-premium">{item.spec}</div>
                        </div>
                      </div>
                    </div>
                    <div className="appt-meta-premium">
                      {item.time} - {item.type}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* ====== MEDICAL RECORDS PREMIUM (ENHANCED LAYOUT) ====== */}
      <div>
        <div className="sec-hdr">
          <div>
            <div className="sec-title">Recent Medical Records</div>
            <div className="sec-sub">Your diagnosis history</div>
          </div>
          <button className="sec-action" onClick={() => setActive('records')}>
            All records
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {records.slice(0, 2).map((record) => (
            <div key={record.id} className="record-card-advanced-premium">
              {/* Left - Medical Icon */}
              <div className="record-icon-section-premium">
                <div className="record-medical-icon">
                  <Pill size={28} strokeWidth={2} />
                </div>
              </div>

              {/* Center - Title, Badge, Info & Actions */}
              <div className="record-header-section-premium">
                <div className="record-top-row-premium">
                  <div className="record-title-wrapper-premium">
                    <div className="record-title-badge-row-premium">
                      <h3 className="record-diagnosis-premium">{record.diagnosis}</h3>
                      <span className={`badge-premium badge-premium-${record.severity === 'mild' ? 'green' : 'amber'}`}>
                        {record.severity === 'mild' ? 'Mild' : 'Moderate'}
                      </span>
                    </div>
                    <div className="record-meta-info-premium">
                      {record.date} - <strong>{record.doctor}</strong>
                    </div>
                  </div>

                  <div className="record-buttons-top-premium">
                    <button className="btn-primary-premium btn-sm-premium" onClick={openRecord}>
                      View full report
                    </button>
                    <button className="btn-secondary-premium btn-sm-premium" onClick={() => downloadRecordSummary(record)}>
                      <ArrowDownRight size={14} style={{ marginRight: '4px' }} />
                      Download PDF
                    </button>
                  </div>
                </div>

                {/* Two Column Layout - Symptoms & Medicines */}
                <div className="record-content-grid-advanced">
                  <div className="record-column-premium">
                    <div className="record-column-title-premium">SYMPTOMS</div>
                    <div className="record-symptoms-list-premium">
                      {record.symptoms.split(',').map((symptom, idx) => (
                        <div key={idx} className="symptom-item-premium">
                          <span className="symptom-icon">◯</span>
                          <span>{symptom.trim()}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="record-column-premium">
                    <div className="record-column-title-premium">MEDICINES PRESCRIBED</div>
                    <div className="record-medicines-list-premium">
                      {record.medicines.split(',').map((medicine, idx) => (
                        <div key={idx} className="medicine-item-premium">
                          <Pill size={16} className="medicine-icon-premium" />
                          <span>{medicine.trim()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

