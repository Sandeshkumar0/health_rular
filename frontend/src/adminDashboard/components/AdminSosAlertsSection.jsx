import { useMemo, useState } from 'react';
import { usePatientData } from '../../shared/usePatientData';
import {
  assignSosAmbulance,
  buildSosMapDirectionsUrl,
  buildSosMapEmbedUrl,
  completeSosAlert,
} from '../../shared/emergencySosService';

export default function AdminSosAlertsSection({ compact = false }) {
  const { data } = usePatientData();
  const [selectedAssignments, setSelectedAssignments] = useState({});

  const sosAlerts = useMemo(
    () =>
      [...(data.sosAlerts || [])].sort(
        (a, b) => new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime(),
      ),
    [data.sosAlerts],
  );
  const ambulanceFleet = data.ambulanceFleet || [];
  const availableAmbulances = ambulanceFleet.filter(
    (ambulance) => String(ambulance.status).toLowerCase() === 'available',
  );

  const handleAssign = (alertId) => {
    const ambulanceId = selectedAssignments[alertId];
    if (!ambulanceId) return;
    assignSosAmbulance(alertId, ambulanceId);
  };

  const handleComplete = (alertId) => {
    completeSosAlert(alertId);
  };

  return (
    <section className="admin-card">
      <div className="admin-card__header">
        <h3>{compact ? 'SOS Alerts' : 'Live Ambulance SOS Alerts'}</h3>
        <span className="admin-badge admin-badge--danger">{sosAlerts.filter((alert) => alert.status === 'Pending').length} pending</span>
      </div>

      {sosAlerts.length ? (
        <ul className="admin-alert-list">
          {sosAlerts.map((alert) => (
            <li key={alert.id} className={`admin-alert-item level-${alert.emergencyStatus === 'critical' ? 'high' : 'medium'}`}>
              <h4>{alert.patientName} - {alert.emergencyStatus}</h4>
              <p>{alert.pickupLocation}</p>
              <p>Hospital: {alert.hospitalName || 'MESYS Hospital'} - {alert.hospitalLocation || alert.pickupLocation}</p>
              <p>{alert.condition}</p>
              <p>Status: {alert.status}</p>
              <p>Assigned: {alert.assignedAmbulanceDriver || alert.assignedAmbulanceId || 'Not assigned'}</p>
              <p>{new Date(alert.createdAt).toLocaleString('en-IN')}</p>

              <div style={{ marginTop: 10, borderRadius: 14, overflow: 'hidden', border: '1px solid #d6e4f5' }}>
                <iframe
                  title={`Map for ${alert.patientName}`}
                  src={buildSosMapEmbedUrl(alert.hospitalLocation || alert.pickupLocation)}
                  style={{ width: '100%', height: 220, border: 0, display: 'block' }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                <a
                  href={buildSosMapDirectionsUrl(alert.hospitalLocation || alert.pickupLocation)}
                  target="_blank"
                  rel="noreferrer"
                  className="admin-export-btn"
                >
                  Open Hospital Map
                </a>
              </div>

              {alert.status === 'Pending' ? (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                  <select
                    value={selectedAssignments[alert.id] || ''}
                    onChange={(event) =>
                      setSelectedAssignments((current) => ({
                        ...current,
                        [alert.id]: event.target.value,
                      }))
                    }
                  >
                    <option value="">Select ambulance</option>
                    {availableAmbulances.map((ambulance) => (
                      <option key={ambulance.id} value={ambulance.id}>
                        {ambulance.id} - {ambulance.driver}
                      </option>
                    ))}
                  </select>
                  <button className="admin-export-btn" onClick={() => handleAssign(alert.id)}>
                    Assign Ambulance
                  </button>
                </div>
              ) : null}

              {alert.status === 'Accepted' || alert.status === 'Reached' ? (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                  <button className="admin-export-btn" onClick={() => handleComplete(alert.id)}>
                    Mark Completed
                  </button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <div className="admin-empty-module">
          <p>No SOS emergency alerts right now.</p>
        </div>
      )}
    </section>
  );
}
