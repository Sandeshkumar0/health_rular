import { CheckCircle2, Clock3, Filter, Siren, Stethoscope } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { usePatientPortal } from '../context/PatientPortalContext';
import { mapSymptomsToDoctor } from '../services/healthAiApi';

const SPECIALIZATIONS = ['General Physician', 'Cardiologist', 'Gastroenterologist', 'Dermatologist'];

const initialForm = {
  symptoms: '',
  specialization: 'General Physician',
  doctorId: '',
  date: '',
  time: '',
  severity: 'Mild',
};

const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

export default function AppointmentsPage() {
  const location = useLocation();
  const { doctors, bookAppointment, upcomingAppointments, pastAppointments } = usePatientPortal();

  const queryDefaults = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return {
      symptoms: params.get('symptoms') ?? initialForm.symptoms,
      specialization: params.get('specialization') ?? initialForm.specialization,
      severity: params.get('severity') ?? initialForm.severity,
    };
  }, [location.search]);

  const [form, setForm] = useState(() => ({
    ...initialForm,
    ...queryDefaults,
  }));
  const [mappingMeta, setMappingMeta] = useState('');
  const [bookingNote, setBookingNote] = useState('');

  const filteredDoctors = useMemo(
    () => doctors.filter((doctor) => doctor.specialization === form.specialization),
    [doctors, form.specialization],
  );

  const selectedDoctorId = useMemo(() => {
    if (!filteredDoctors.length) return '';
    return filteredDoctors.some((doctor) => doctor.id === form.doctorId)
      ? form.doctorId
      : filteredDoctors[0].id;
  }, [filteredDoctors, form.doctorId]);

  const handleMapDoctor = async () => {
    if (!form.symptoms.trim()) {
      setMappingMeta('Enter symptoms first for smart mapping.');
      return;
    }

    const mapping = await mapSymptomsToDoctor(form.symptoms);
    setForm((previous) => ({ ...previous, specialization: mapping.specialization }));
    setMappingMeta(`Doctor category auto-selected: ${mapping.specialization} (${mapping.source})`);
  };

  const handleBook = (event) => {
    event.preventDefault();

    if (!selectedDoctorId || !form.date || !form.time || !form.symptoms.trim()) {
      setBookingNote('Please fill all required fields before booking.');
      return;
    }

    const appointment = bookAppointment({
      ...form,
      doctorId: selectedDoctorId,
    });
    if (!appointment) {
      setBookingNote('Unable to complete booking. Please try again.');
      return;
    }

    setBookingNote(`Appointment confirmed with ${appointment.doctorName} on ${formatDateTime(appointment.dateTime)}.`);
  };

  return (
    <div className="patient-page page-container">
      <section className="section-head section-head--compact">
        <h1>Appointment Booking</h1>
        <p>Smart doctor mapping + instant appointment confirmation.</p>
      </section>

      <section className="appointment-layout">
        <article className="panel">
          <h2>Book Appointment</h2>
          <form className="appointment-form" onSubmit={handleBook}>
            <label>
              Symptoms
              <textarea
                value={form.symptoms}
                placeholder="Example: chest pain since morning"
                onChange={(event) => setForm((previous) => ({ ...previous, symptoms: event.target.value }))}
                required
              />
            </label>

            <div className="action-row">
              <button type="button" className="btn btn--outline" onClick={handleMapDoctor}>
                <Filter size={16} />
                Auto-select Doctor Category
              </button>
              <span className="muted">{mappingMeta}</span>
            </div>

            <label>
              Doctor Category
              <select
                value={form.specialization}
                onChange={(event) => setForm((previous) => ({ ...previous, specialization: event.target.value }))}
              >
                {SPECIALIZATIONS.map((specialization) => (
                  <option key={specialization} value={specialization}>
                    {specialization}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Select Doctor
              <select
                value={selectedDoctorId}
                onChange={(event) => setForm((previous) => ({ ...previous, doctorId: event.target.value }))}
                required
              >
                {filteredDoctors.length ? (
                  filteredDoctors.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.name} | {doctor.location} | Fee {doctor.fee}
                    </option>
                  ))
                ) : (
                  <option value="">No doctors available</option>
                )}
              </select>
            </label>

            <div className="two-col-grid">
              <label>
                Date
                <input
                  type="date"
                  value={form.date}
                  onChange={(event) => setForm((previous) => ({ ...previous, date: event.target.value }))}
                  required
                />
              </label>
              <label>
                Time
                <input
                  type="time"
                  value={form.time}
                  onChange={(event) => setForm((previous) => ({ ...previous, time: event.target.value }))}
                  required
                />
              </label>
            </div>

            <label>
              Case Severity
              <select
                value={form.severity}
                onChange={(event) => setForm((previous) => ({ ...previous, severity: event.target.value }))}
              >
                <option>Mild</option>
                <option>Moderate</option>
                <option>Severe</option>
              </select>
            </label>

            <button type="submit" className="btn btn--full btn--mint">
              Confirm Booking
            </button>
          </form>

          {bookingNote ? (
            <article className="booking-note">
              <CheckCircle2 size={16} />
              <p>{bookingNote}</p>
            </article>
          ) : null}
        </article>

        <aside className="appointment-side">
          <article className="panel upcoming-card">
            <div className="card-title-row">
              <Clock3 size={18} />
              <h3>Upcoming Appointments</h3>
            </div>
            {upcomingAppointments.length ? (
              <div className="appointment-list">
                {upcomingAppointments.map((appointment) => (
                  <article className="appointment-item" key={appointment.id}>
                    <h4>{appointment.specialization}</h4>
                    <p>{appointment.doctorName}</p>
                    <small>{formatDateTime(appointment.dateTime)}</small>
                  </article>
                ))}
              </div>
            ) : (
              <p className="muted">No upcoming appointments.</p>
            )}
          </article>

          <article className="panel">
            <div className="card-title-row">
              <Stethoscope size={18} />
              <h3>Past Appointments</h3>
            </div>
            {pastAppointments.length ? (
              <div className="appointment-list">
                {pastAppointments.map((appointment) => (
                  <article className="appointment-item" key={appointment.id}>
                    <h4>{appointment.specialization}</h4>
                    <p>{appointment.doctorName}</p>
                    <small>{formatDateTime(appointment.dateTime)}</small>
                  </article>
                ))}
              </div>
            ) : (
              <p className="muted">No past appointments.</p>
            )}
          </article>

          {form.severity === 'Severe' ? (
            <article className="panel emergency-card">
              <div className="card-title-row">
                <Siren size={18} />
                <h3>Emergency Alert</h3>
              </div>
              <p>Severe case detected. Book earliest slot and keep emergency contact ready.</p>
            </article>
          ) : null}
        </aside>
      </section>
    </div>
  );
}
