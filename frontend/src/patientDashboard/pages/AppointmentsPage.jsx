import { useState } from 'react';
import MesysLogo from '../components/common/MesysLogo';
import { DOCTORS, SYMPTOM_MAP } from '../data/mockData';
import { usePatientData } from '../../shared/usePatientData';

export default function AppointmentsPage() {
  const [sub, setSub] = useState('upcoming');
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [bookDate, setBookDate] = useState('');
  const [bookTime, setBookTime] = useState('');
  const [symptomFilter, setSymptomFilter] = useState('');
  const [booked, setBooked] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const { data, updateData } = usePatientData();

  const appointments = data.appointments;

  const filteredDocs = symptomFilter
    ? DOCTORS.filter((doctor) => {
        const keyword = symptomFilter.toLowerCase();
        const specs = Object.entries(SYMPTOM_MAP)
          .filter(([entry]) => keyword.includes(entry))
          .flatMap(([, value]) => value);
        return specs.length === 0 || specs.some((spec) => doctor.spec.toLowerCase().includes(spec.toLowerCase()));
      })
    : DOCTORS;

  const confirmBooking = () => {
    if (!selectedDoc || !bookDate || !bookTime) {
      setActionMessage('Please select doctor, date and time.');
      setTimeout(() => setActionMessage(''), 2200);
      return;
    }

    const dateObject = new Date(bookDate);
    const entry = {
      id: Date.now(),
      doctor: selectedDoc.name,
      spec: selectedDoc.spec,
      date: dateObject.getDate().toString(),
      month: dateObject.toLocaleString('en', { month: 'short' }),
      time: bookTime,
      type: 'Consultation',
      status: 'pending',
      reason: symptomFilter || 'General consultation',
    };

    updateData((current) => ({
      ...current,
      appointments: [...current.appointments, entry],
    }));

    setBooked(true);
    setSelectedDoc(null);
    setBookDate('');
    setBookTime('');

    setTimeout(() => {
      setBooked(false);
      setSub('upcoming');
    }, 2000);
    setActionMessage('Appointment booked successfully.');
    setTimeout(() => setActionMessage(''), 2200);
  };

  const cancelAppointment = (appointmentId) => {
    updateData((current) => ({
      ...current,
      appointments: current.appointments.map((item) => (item.id === appointmentId ? { ...item, status: 'cancelled' } : item)),
    }));
    setActionMessage('Appointment marked as cancelled.');
    setTimeout(() => setActionMessage(''), 2200);
  };

  const rescheduleAppointment = (appointment) => {
    const matchingDoctor =
      DOCTORS.find((doctor) => appointment.doctor.includes(doctor.name.replace('Dr. ', ''))) || null;
    setSelectedDoc(matchingDoctor);
    setSymptomFilter(appointment.reason || appointment.problem || '');
    setBookDate(new Date().toISOString().split('T')[0]);
    setBookTime(appointment.time || '');
    setSub('book');
    setActionMessage('Choose new date/time and confirm booking.');
    setTimeout(() => setActionMessage(''), 2200);
  };

  const viewSummary = (appointment) => {
    setActionMessage(`Summary: ${appointment.doctor} consultation for ${appointment.type}.`);
    setTimeout(() => setActionMessage(''), 2400);
  };

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-hero-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <MesysLogo size="icon" />
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>MESYS Health</span>
          </div>
          <h1>Appointments</h1>
          <p>Manage your doctor visits, past and upcoming</p>
        </div>
        <div className="page-hero-badge">Smart Doctor Mapping</div>
      </div>

      {booked ? <div className="alert-strip alert-success mb-16">Appointment booked successfully</div> : null}
      {actionMessage ? <div className="alert-strip alert-info mb-16">{actionMessage}</div> : null}

      <div className="sub-tabs">
        {[
          { id: 'upcoming', label: 'Upcoming' },
          { id: 'past', label: 'Past' },
          { id: 'book', label: 'Book New' },
        ].map((tab) => (
          <button key={tab.id} className={`sub-tab${sub === tab.id ? ' active' : ''}`} onClick={() => setSub(tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>

      {sub === 'upcoming' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="alert-strip alert-info">If a doctor cancels, MESYS automatically reassigns you.</div>
          {appointments
            .filter((item) => item.status !== 'completed')
            .map((item) => (
              <div key={item.id} className="appt-card">
                <div className="appt-cal">
                  <div className="appt-cal-top">{item.month}</div>
                  <div className="appt-cal-day">{item.date}</div>
                  <div className="appt-cal-mo">2026</div>
                </div>

                <div className="appt-body">
                  <div className="appt-doc">{item.doctor}</div>
                  <div className="appt-spec">{item.spec}</div>
                  <div className="appt-meta">{item.time} · {item.type}</div>
                  <div className="appt-footer">
                    <span className={`badge badge-${item.status === 'accepted' ? 'green' : 'amber'}`}>
                      {item.status === 'accepted' ? 'Confirmed' : 'Pending'}
                    </span>
                    <button className="btn btn-ghost btn-xs" onClick={() => rescheduleAppointment(item)}>
                      Reschedule
                    </button>
                    <button className="btn btn-danger btn-xs" onClick={() => cancelAppointment(item.id)}>
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      ) : null}

      {sub === 'past' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {appointments
            .filter((item) => item.status === 'completed')
            .map((item) => (
              <div key={item.id} className="appt-card">
                <div className="appt-cal">
                  <div className="appt-cal-top">{item.month}</div>
                  <div className="appt-cal-day">{item.date}</div>
                  <div className="appt-cal-mo">2026</div>
                </div>

                <div className="appt-body">
                  <div className="appt-doc">{item.doctor}</div>
                  <div className="appt-spec">{item.spec}</div>
                  <div className="appt-meta">{item.time} · {item.type}</div>
                  <div className="appt-footer">
                    <span className="badge badge-blue">Completed</span>
                    <button className="btn btn-ghost btn-xs" onClick={() => viewSummary(item)}>
                      View Summary
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      ) : null}

      {sub === 'book' ? (
        <div>
          <div className="card mb-16">
            <div className="card-title">
              <div className="card-title-icon">Find</div>
              Smart Doctor Finder
            </div>

            <div className="form-group mb-16">
              <label className="form-label">Describe your symptoms (auto-suggests specialist)</label>
              <input
                className="form-input"
                value={symptomFilter}
                onChange={(event) => setSymptomFilter(event.target.value)}
                placeholder="e.g. chest pain, stomach ache, skin rash..."
              />
            </div>

            {symptomFilter ? (
              <div className="alert-strip alert-info mb-12">
                Showing recommended specialists for: <strong>{symptomFilter}</strong>
              </div>
            ) : null}

            <div className="grid-3" style={{ gap: 10 }}>
              {filteredDocs.map((doctor) => (
                <div key={doctor.id} className={`doc-card${selectedDoc?.id === doctor.id ? ' selected' : ''}`} onClick={() => setSelectedDoc(doctor)}>
                  <div className="doc-avatar">{doctor.init}</div>
                  <div className="doc-name">{doctor.name}</div>
                  <div className="doc-spec">{doctor.spec}</div>
                  <div className="doc-rating">
                    Rating {doctor.rating} · {doctor.exp}
                  </div>
                  <div style={{ fontSize: 11, color: '#1D9E75', marginTop: 4, fontWeight: 600 }}>Available: {doctor.avail}</div>
                </div>
              ))}
            </div>
          </div>

          {selectedDoc ? (
            <div className="card">
              <div className="card-title">
                <div className="card-title-icon">Slot</div>
                Book with {selectedDoc.name}
              </div>

              <div className="form-row mb-16">
                <div className="form-group">
                  <label className="form-label">Select Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={bookDate}
                    onChange={(event) => setBookDate(event.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Select Time</label>
                  <select className="form-input" value={bookTime} onChange={(event) => setBookTime(event.target.value)}>
                    <option value="">Choose time slot</option>
                    {['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'].map((slot) => (
                      <option key={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button className="btn btn-primary" onClick={confirmBooking}>
                Confirm Appointment
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
