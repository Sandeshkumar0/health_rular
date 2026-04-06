function getStatusBadge(status) {
  if (status === 'pending') return 'badge-amber';
  if (status === 'accepted') return 'badge-blue';
  if (status === 'completed') return 'badge-green';
  return 'badge-gray';
}

function severityClass(severity = '') {
  const value = severity.toLowerCase();
  if (value === 'severe') return 'sev-severe';
  if (value === 'moderate') return 'sev-moderate';
  return 'sev-mild';
}

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((chunk) => chunk[0])
    .join('')
    .toUpperCase();
}

function AppointmentCard({ appointment, onAccept, onOpen, onVideoStart, showAcceptOnly }) {
  return (
    <article className="doctor-appointment-card">
      <div className="doctor-appointment-card__head">
        <div className="doctor-appointment-ident">
          <div className="doctor-appointment-avatar">{initials(appointment.patientName)}</div>
          <div>
            <h4>{appointment.patientName}</h4>
            <p>
              {appointment.reason} · {appointment.age}{appointment.gender?.[0]}
            </p>
          </div>
        </div>

        <div className="doctor-appointment-status">
          <span className={`badge ${getStatusBadge(appointment.status)}`}>{appointment.status}</span>
          {appointment.chatbotSeverity ? <span className={`severity-badge ${severityClass(appointment.chatbotSeverity)}`}>{appointment.chatbotSeverity}</span> : null}
        </div>
      </div>

      <div className="doctor-appointment-meta">
        <span>{appointment.time}</span>
        <span>{appointment.urgency || 'Regular'}</span>
      </div>

      <div className="doctor-appointment-card__actions">
        {appointment.status === 'pending' ? (
          <button className="btn btn-accept" onClick={() => onAccept(appointment)}>
            Accept & Open
          </button>
        ) : null}
        {!showAcceptOnly && appointment.status === 'accepted' ? (
          <button
            className="btn btn-video"
            onClick={() => onVideoStart?.(appointment)}
            title="Start video consultation"
          >
            📹 Video Call
          </button>
        ) : null}
        {!showAcceptOnly ? (
          <button
            className="btn btn-view"
            onClick={() => onOpen(appointment)}
            disabled={appointment.status === 'pending'}
            title={appointment.status === 'pending' ? 'Accept appointment to open patient case' : 'Open patient case'}
          >
            View Case
          </button>
        ) : null}
      </div>
    </article>
  );
}

function AppointmentColumn({ title, items, onAccept, onOpen, onVideoStart, showAcceptOnly = false }) {
  return (
    <section className="card">
      <div className="card-title">{title}</div>
      <div className="appt-list">
        {items.length ? (
          items.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              onAccept={onAccept}
              onOpen={onOpen}
              onVideoStart={onVideoStart}
              showAcceptOnly={showAcceptOnly}
            />
          ))
        ) : (
          <div className="empty-state">
            <div className="empty-text">No appointments</div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function AppointmentsBoard({ appointments, onAccept, onOpen, onVideoStart, mode = 'columns', statusFilter = 'all' }) {
  const pending = appointments.filter((item) => item.status === 'pending');
  const accepted = appointments.filter((item) => item.status === 'accepted');
  const completed = appointments.filter((item) => item.status === 'completed');

  if (mode === 'list') {
    const list =
      statusFilter === 'pending'
        ? pending
        : statusFilter === 'accepted'
          ? accepted
          : statusFilter === 'completed'
            ? completed
            : appointments;

    return (
      <section className="card">
        <div className="appt-list">
          {list.length ? (
            list.map((appointment) => (
              <AppointmentCard key={appointment.id} appointment={appointment} onAccept={onAccept} onOpen={onOpen} onVideoStart={onVideoStart} />
            ))
          ) : (
            <div className="empty-state">
              <div className="empty-text">No appointments in this view</div>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="doctor-appointment-grid">
      <AppointmentColumn title={`Pending Appointments (${pending.length})`} items={pending} onAccept={onAccept} onOpen={onOpen} onVideoStart={onVideoStart} showAcceptOnly />
      <AppointmentColumn title={`Accepted Appointments (${accepted.length})`} items={accepted} onAccept={onAccept} onOpen={onOpen} onVideoStart={onVideoStart} />
      <AppointmentColumn title={`Completed Consultations (${completed.length})`} items={completed} onAccept={onAccept} onOpen={onOpen} onVideoStart={onVideoStart} />
    </section>
  );
}
