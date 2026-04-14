import { useEffect, useMemo, useState } from 'react';
import { Ambulance, BellRing, Clock3, MapPin } from 'lucide-react';
import { buildSosRouteEmbedUrl, createSosAlert, retrySosAlert } from '../../../shared/emergencySosService';
import { usePatientData } from '../../../shared/usePatientData';

export default function PatientSosEmergencyCard() {
  const { data } = usePatientData();
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [showTracking, setShowTracking] = useState(false);

  const latestAlert = useMemo(
    () =>
      (data.sosAlerts || [])
        .filter((alert) => String(alert.patientId) === String(data.patient?.id))
        .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime())[0] || null,
    [data.patient?.id, data.sosAlerts],
  );

  const mappedAmbulance = useMemo(() => {
    if (!latestAlert) return (data.ambulanceFleet || []).find((ambulance) => ambulance.status === 'Available') || null;

    return (
      (data.ambulanceFleet || []).find((ambulance) => ambulance.id === latestAlert.assignedAmbulanceId) ||
      (data.ambulanceFleet || []).find((ambulance) => ambulance.status === 'Available') ||
      (data.ambulanceFleet || [])[0] ||
      null
    );
  }, [data.ambulanceFleet, latestAlert]);

  useEffect(() => {
    if (latestAlert) {
      setShowTracking(true);
    }
  }, [latestAlert]);

  const handleTriggerSos = () => {
    setSending(true);
    const result = createSosAlert({
      patientId: data.patient?.id,
      patientName: data.patient?.name,
      pickupLocation: data.patientLocation || data.patient?.city,
      condition:
        data.patientClinicalDecision?.doctorDiagnosisSync?.diagnosis ||
        data.chatbotSummary?.symptoms ||
        'Emergency assistance required',
    });
    setMessage(result.message);
    setSending(false);
    setShowTracking(true);
  };

  const handleRetry = () => {
    if (!latestAlert?.id) return;
    const result = retrySosAlert(latestAlert.id);
    setMessage(result.message);
    setShowTracking(true);
  };

  return (
    <div className="card mb-16">
      <div className="card-title">SOS Emergency</div>

      <div className="alert-strip alert-danger mb-12">
        Emergency requests are instantly shared with all available ambulances and visible to hospital admin.
      </div>

      <div className="record-row">
        <span className="record-key">Patient:</span>
        <span className="record-val">{data.patient?.name || 'Patient'}</span>
      </div>
      <div className="record-row">
        <span className="record-key">Pickup Location:</span>
        <span className="record-val">{data.patientLocation || data.patient?.city || 'Location pending'}</span>
      </div>
      <div className="record-row">
        <span className="record-key">Condition:</span>
        <span className="record-val">
          {data.patientClinicalDecision?.doctorDiagnosisSync?.diagnosis ||
            data.chatbotSummary?.symptoms ||
            'Emergency assistance required'}
        </span>
      </div>

      <div className="record-actions mt-12">
        <button className="btn btn-danger" onClick={handleTriggerSos} disabled={sending}>
          <Ambulance size={16} style={{ marginRight: 8 }} />
          {sending ? 'Sending SOS...' : 'SOS Emergency'}
        </button>
      </div>

      {message ? <div className="alert-strip alert-info mt-12">{message}</div> : null}

      {latestAlert ? (
        <div className="card mt-12" style={{ boxShadow: 'none' }}>
          <div className="record-row">
            <span className="record-key">
              <BellRing size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />
              Latest Alert
            </span>
            <span className={`badge ${latestAlert.status === 'Accepted' ? 'badge-green' : latestAlert.status === 'Completed' ? 'badge-blue' : 'badge-red'}`}>
              {latestAlert.status}
            </span>
          </div>
          <div className="record-row">
            <span className="record-key"><MapPin size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />Location</span>
            <span className="record-val">{latestAlert.pickupLocation}</span>
          </div>
          <div className="record-row">
            <span className="record-key"><Clock3 size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />Timestamp</span>
            <span className="record-val">{new Date(latestAlert.createdAt).toLocaleString('en-IN')}</span>
          </div>
          <div className="record-row">
            <span className="record-key">Assigned Ambulance</span>
            <span className="record-val">{latestAlert.assignedAmbulanceDriver || latestAlert.assignedAmbulanceId || 'Awaiting assignment'}</span>
          </div>
          {latestAlert.status === 'Pending' ? (
            <div className="record-actions mt-12">
              <button className="btn btn-outline btn-sm" onClick={handleRetry}>
                Retry Alert
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {latestAlert && showTracking && mappedAmbulance ? (
        <div className="card mt-12" style={{ boxShadow: 'none' }}>
          <div className="card-title">Ambulance Route Preview</div>
          <div className="record-row">
            <span className="record-key">Ambulance</span>
            <span className="record-val">{mappedAmbulance.id} - {mappedAmbulance.driver}</span>
          </div>
          <div className="record-row">
            <span className="record-key">Current Location</span>
            <span className="record-val">{mappedAmbulance.location}</span>
          </div>
          <div className="record-row">
            <span className="record-key">Pickup Route</span>
            <span className="record-val">{mappedAmbulance.location} to {latestAlert.pickupLocation}</span>
          </div>
          <div
            style={{
              marginTop: '12px',
              overflow: 'hidden',
              borderRadius: '18px',
              border: '1px solid rgba(80, 128, 205, 0.18)',
              background: 'rgba(238, 246, 255, 0.78)',
            }}
          >
            <iframe
              title={`Ambulance route for ${latestAlert.patientName}`}
              src={buildSosRouteEmbedUrl(mappedAmbulance.location, latestAlert.pickupLocation)}
              style={{ width: '100%', height: '260px', border: 0, display: 'block' }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="alert-strip alert-info mt-12">
            Dummy live tracking: ambulance current location and route path are shown here after SOS is triggered.
          </div>
        </div>
      ) : null}
    </div>
  );
}
