export default function AppointmentList({ appointments, onAccept, onReject }) {
  return (
    <section className="doctor-list">
      {appointments.length === 0 && <p>No pending or accepted appointments.</p>}
      {appointments.map((appointment) => (
        <article key={appointment.id} className="doctor-list-item">
          <div>
            <div className="doctor-list-item__title">{appointment.patientName}</div>
            <div className="doctor-list-item__meta">Time: {appointment.time}</div>
            <div className="doctor-list-item__meta">Problem: {appointment.problem}</div>
            <div className={`doctor-list-item__severity sev-${appointment.severity.toLowerCase()}`}>{appointment.severity}</div>
          </div>
          <div className="doctor-list-item__actions">
            <button className="btn btn-primary" onClick={() => onAccept(appointment)}>
              {appointment.status === 'accepted' ? 'Open case' : 'Accept'}
            </button>
            {appointment.status === 'pending' && (
              <button className="btn btn-outline" onClick={() => onReject(appointment)}>Reject</button>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
