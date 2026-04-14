import { getHealthData, updateHealthData } from './healthStore';

function nowIso() {
  return new Date().toISOString();
}

function normalizeLocation(location = '') {
  return String(location || 'MESYS Hospital').trim();
}

function getHospitalDestination(snapshot) {
  return {
    hospitalName: snapshot.hospitalName || 'MESYS Hospital',
    hospitalLocation: snapshot.hospitalLocation || 'MESYS Hospital, Bhubaneswar, Odisha',
  };
}

function severityFromCondition(condition = '') {
  const text = String(condition || '').toLowerCase();
  return ['chest', 'stroke', 'bleed', 'kidney', 'critical', 'severe', 'unconscious'].some((keyword) =>
    text.includes(keyword),
  )
    ? 'critical'
    : 'default';
}

export function createSosAlert(overrides = {}) {
  const snapshot = getHealthData();
  const patient = snapshot.patient || {};
  const destination = getHospitalDestination(snapshot);
  const emergencyStatus = severityFromCondition(
    overrides.condition ||
      snapshot.patientClinicalDecision?.doctorDiagnosisSync?.diagnosis ||
      snapshot.chatbotSummary?.symptoms ||
      '',
  );

  const request = {
    id: `SOS-${Date.now()}`,
    patientId: overrides.patientId || patient.id || 'PATIENT',
    patientName: overrides.patientName || patient.name || 'Patient',
    pickupLocation: overrides.pickupLocation || snapshot.patientLocation || patient.city || 'Location pending',
    condition:
      overrides.condition ||
      snapshot.patientClinicalDecision?.doctorDiagnosisSync?.diagnosis ||
      snapshot.chatbotSummary?.symptoms ||
      'Emergency assistance required',
    emergencyStatus,
    status: 'Pending',
    assignedAmbulanceId: null,
    assignedAmbulanceDriver: '',
    hospitalName: overrides.hospitalName || destination.hospitalName,
    hospitalLocation: overrides.hospitalLocation || destination.hospitalLocation,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    retryCount: 0,
  };

  updateHealthData((current) => ({
    ...current,
    sosAlerts: [request, ...(current.sosAlerts || [])],
  }));

  const refreshed = getHealthData();
  const hasAvailableAmbulance = (refreshed.ambulanceFleet || []).some(
    (ambulance) => String(ambulance.status).toLowerCase() === 'available',
  );

  return {
    ok: true,
    request,
    hasAvailableAmbulance,
    message: hasAvailableAmbulance
      ? 'SOS alert sent to available ambulances.'
      : 'No ambulance available, please wait',
  };
}

export function retrySosAlert(alertId) {
  updateHealthData((current) => ({
    ...current,
    sosAlerts: (current.sosAlerts || []).map((alert) =>
      alert.id === alertId
        ? {
            ...alert,
            updatedAt: nowIso(),
            retryCount: (alert.retryCount || 0) + 1,
          }
        : alert,
    ),
  }));

  const refreshed = getHealthData();
  const alert = (refreshed.sosAlerts || []).find((item) => item.id === alertId);
  const hasAvailableAmbulance = (refreshed.ambulanceFleet || []).some(
    (ambulance) => String(ambulance.status).toLowerCase() === 'available',
  );

  return {
    ok: true,
    request: alert,
    hasAvailableAmbulance,
    message: hasAvailableAmbulance
      ? 'SOS alert retried for available ambulances.'
      : 'No ambulance available, please wait',
  };
}

export function acceptSosAlert(alertId, ambulanceId) {
  updateHealthData((current) => ({
    ...current,
    sosAlerts: (current.sosAlerts || []).map((alert) =>
      alert.id === alertId && alert.status === 'Pending'
        ? {
            ...alert,
            status: 'Accepted',
            assignedAmbulanceId: ambulanceId,
            assignedAmbulanceDriver:
              (current.ambulanceFleet || []).find((ambulance) => ambulance.id === ambulanceId)?.driver || '',
            updatedAt: nowIso(),
          }
        : alert,
    ),
    ambulanceFleet: (current.ambulanceFleet || []).map((ambulance) =>
      ambulance.id === ambulanceId
        ? {
            ...ambulance,
            status: 'On Duty',
            assignedAlertId: alertId,
            lastUpdatedAt: nowIso(),
          }
        : ambulance,
    ),
  }));

  return getHealthData();
}

export function completeSosAlert(alertId) {
  updateHealthData((current) => {
    const target = (current.sosAlerts || []).find((alert) => alert.id === alertId);
    return {
      ...current,
      sosAlerts: (current.sosAlerts || []).map((alert) =>
        alert.id === alertId
          ? {
              ...alert,
              status: 'Completed',
              updatedAt: nowIso(),
            }
          : alert,
      ),
      ambulanceFleet: (current.ambulanceFleet || []).map((ambulance) =>
        ambulance.id === target?.assignedAmbulanceId
          ? {
              ...ambulance,
              status: 'Available',
              assignedAlertId: null,
              lastUpdatedAt: nowIso(),
            }
          : ambulance,
      ),
    };
  });

  return getHealthData();
}

export function assignSosAmbulance(alertId, ambulanceId) {
  return acceptSosAlert(alertId, ambulanceId);
}

export function markSosReached(alertId) {
  updateHealthData((current) => ({
    ...current,
    sosAlerts: (current.sosAlerts || []).map((alert) =>
      alert.id === alertId
        ? {
            ...alert,
            status: 'Reached',
            updatedAt: nowIso(),
          }
        : alert,
    ),
  }));

  return getHealthData();
}

export function buildSosMapEmbedUrl(location = '') {
  const query = encodeURIComponent(normalizeLocation(location));
  return `https://maps.google.com/maps?q=${query}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
}

export function buildSosMapDirectionsUrl(location = '') {
  const query = encodeURIComponent(normalizeLocation(location));
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function buildSosRouteEmbedUrl(origin = '', destination = '') {
  const originQuery = encodeURIComponent(normalizeLocation(origin));
  const destinationQuery = encodeURIComponent(normalizeLocation(destination));
  return `https://maps.google.com/maps?saddr=${originQuery}&daddr=${destinationQuery}&z=13&output=embed`;
}
