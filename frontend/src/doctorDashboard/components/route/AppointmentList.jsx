export default function AppointmentList({ appointments, onAccept, onReject, loadingId }) {
  return (
    <section className="doctor-list">
      {appointments.map((appointment) => (
        <article key={appointment.id} className="doctor-list-item">
          <div>
            <div className="doctor-list-item__title">{appointment.patientName}</div>
            <div className="doctor-list-item__meta">Time: {appointment.time}</div>
            <div className="doctor-list-item__meta">Problem: {appointment.problem}</div>
            <div className={`doctor-list-item__severity sev-${appointment.severity.toLowerCase()}`}>{appointment.severity}</div>
          </div>
          <div className="doctor-list-item__actions">
            <button className={`btn btn-primary ${loadingId === appointment.id ? 'btn-loading' : ''}`} onClick={() => onAccept(appointment)} disabled={loadingId === appointment.id}>
              {loadingId === appointment.id ? 'Accepting...' : 'Accept'}
            </button>
            <button className="btn btn-outline" onClick={() => onReject(appointment.id)}>
              Reject
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
