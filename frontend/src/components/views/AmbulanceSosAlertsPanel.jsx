import React, { useEffect, useMemo, useState } from 'react';
import {
  acceptSosAlert,
  buildSosMapDirectionsUrl,
  buildSosMapEmbedUrl,
  markSosReached,
} from '../../shared/emergencySosService';
import { getHealthData, subscribeHealthData } from '../../shared/healthStore';

const AmbulanceSosAlertsPanel = ({ currentUser, setAmbulances }) => {
  const [shared, setShared] = useState(() => getHealthData());
  const [dismissedNotifications, setDismissedNotifications] = useState({});
  const [activeNotificationKey, setActiveNotificationKey] = useState('');

  useEffect(() => subscribeHealthData(setShared), []);

  useEffect(() => {
    if (!setAmbulances) return undefined;
    setAmbulances(shared.ambulanceFleet || []);
    return undefined;
  }, [setAmbulances, shared.ambulanceFleet]);

  const currentAmbulanceId = currentUser?.id;
  const visibleAlerts = useMemo(
    () =>
      [...(shared.sosAlerts || [])]
        .sort(
          (a, b) =>
            new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime(),
        )
        .filter((alert) => {
        if (alert.status === 'Pending') return true;
        if (alert.status === 'Accepted' || alert.status === 'Reached') return alert.assignedAmbulanceId === currentAmbulanceId;
        return alert.assignedAmbulanceId === currentAmbulanceId;
      }),
    [currentAmbulanceId, shared.sosAlerts],
  );

  const highlightedAlert = useMemo(
    () =>
      visibleAlerts.find(
        (alert) =>
          alert.status === 'Accepted' && alert.assignedAmbulanceId === currentAmbulanceId,
      ) ||
      visibleAlerts.find((alert) => alert.status === 'Pending') ||
      visibleAlerts.find(
        (alert) =>
          alert.status === 'Reached' && alert.assignedAmbulanceId === currentAmbulanceId,
      ) ||
      null,
    [currentAmbulanceId, visibleAlerts],
  );

  useEffect(() => {
    if (!highlightedAlert) {
      setActiveNotificationKey('');
      return;
    }

    const nextKey = `${highlightedAlert.id}:${highlightedAlert.status}`;
    if (!dismissedNotifications[nextKey]) {
      setActiveNotificationKey(nextKey);
    }
  }, [dismissedNotifications, highlightedAlert]);

  const newAlertsCount = visibleAlerts.filter((alert) => alert.status === 'Pending').length;
  const currentAmbulance = (shared.ambulanceFleet || []).find((ambulance) => ambulance.id === currentAmbulanceId);
  const activeNotification =
    highlightedAlert && activeNotificationKey === `${highlightedAlert.id}:${highlightedAlert.status}`
      ? highlightedAlert
      : null;

  const handleAccept = (alertId) => {
    if (!currentAmbulanceId) return;
    acceptSosAlert(alertId, currentAmbulanceId);
  };

  const handleReached = (alertId) => {
    markSosReached(alertId);
  };

  const dismissNotification = () => {
    if (!activeNotification) return;
    const key = `${activeNotification.id}:${activeNotification.status}`;
    setDismissedNotifications((current) => ({
      ...current,
      [key]: true,
    }));
    setActiveNotificationKey('');
  };

  return (
    <>
      {activeNotification ? (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(15, 23, 42, 0.35)',
            padding: '16px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '1024px',
              borderRadius: '28px',
              border: '1px solid rgba(18, 86, 190, 0.18)',
              background: 'linear-gradient(180deg, rgba(244,249,255,0.98) 0%, rgba(231,241,255,0.96) 100%)',
              boxShadow: '0 30px 60px rgba(15, 23, 42, 0.28)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                borderBottom: '1px solid rgba(18, 86, 190, 0.14)',
                padding: '16px 24px',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '28px', fontWeight: 900, color: '#0b3f91' }}>Ambulance Emergency Notification</h3>
                <p style={{ margin: '6px 0 0', fontSize: '14px', fontWeight: 700, color: '#1456b8' }}>
                  Reach the patient location as soon as possible.
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span
                  style={{
                    padding: '8px 12px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 900,
                    background: activeNotification.emergencyStatus === 'critical' ? '#fee2e2' : '#fef3c7',
                    color: activeNotification.emergencyStatus === 'critical' ? '#991b1b' : '#92400e',
                  }}
                >
                  {activeNotification.emergencyStatus}
                </span>
                <button
                  type="button"
                  onClick={dismissNotification}
                  style={{
                    minHeight: '42px',
                    padding: '0 16px',
                    borderRadius: '999px',
                    border: '1px solid rgba(18, 86, 190, 0.18)',
                    background: 'rgba(255,255,255,0.86)',
                    color: '#0b3f91',
                    fontSize: '14px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  Close
                </button>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gap: 0,
                gridTemplateColumns: 'minmax(0, 1.1fr) minmax(320px, 0.9fr)',
              }}
            >
              <div style={{ minHeight: '320px', background: 'rgba(218, 232, 250, 0.78)' }}>
                <iframe
                  title={`Map for ${activeNotification.patientName}`}
                  src={buildSosMapEmbedUrl(activeNotification.hospitalLocation || activeNotification.pickupLocation)}
                  style={{ height: '100%', minHeight: '320px', width: '100%', border: 0, display: 'block' }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div style={{ display: 'grid', gap: '16px', padding: '24px' }}>
                <div>
                  <p style={{ margin: 0, fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.18em', color: '#5e7dad' }}>Patient</p>
                  <h4 style={{ margin: '6px 0 0', fontSize: '28px', fontWeight: 900, color: '#0b3f91' }}>{activeNotification.patientName}</h4>
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.18em', color: '#5e7dad' }}>Pickup Location</p>
                  <p style={{ margin: '6px 0 0', fontSize: '16px', fontWeight: 800, color: '#1456b8' }}>{activeNotification.pickupLocation}</p>
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.18em', color: '#5e7dad' }}>Destination Hospital</p>
                  <p style={{ margin: '6px 0 0', fontSize: '16px', fontWeight: 800, color: '#1456b8' }}>
                    {activeNotification.hospitalName || 'MESYS Hospital'} - {activeNotification.hospitalLocation || activeNotification.pickupLocation}
                  </p>
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.18em', color: '#5e7dad' }}>Condition</p>
                  <p style={{ margin: '6px 0 0', fontSize: '16px', fontWeight: 800, color: '#1456b8' }}>{activeNotification.condition}</p>
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.18em', color: '#5e7dad' }}>Current Status</p>
                  <p style={{ margin: '6px 0 0', fontSize: '16px', fontWeight: 900, color: '#0b3f91' }}>{activeNotification.status}</p>
                </div>
                <div style={{ paddingTop: '8px' }}>
                  <a
                    href={buildSosMapDirectionsUrl(activeNotification.hospitalLocation || activeNotification.pickupLocation)}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: '46px',
                      padding: '0 18px',
                      borderRadius: '14px',
                      background: 'rgba(255,255,255,0.88)',
                      border: '1px solid rgba(18, 86, 190, 0.18)',
                      color: '#0b3f91',
                      fontSize: '14px',
                      fontWeight: 900,
                      textDecoration: 'none',
                    }}
                  >
                    Navigate to Hospital
                  </a>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', paddingTop: '8px' }}>
                  {activeNotification.status === 'Pending' ? (
                    <button
                      onClick={() => handleAccept(activeNotification.id)}
                      style={{
                        minHeight: '48px',
                        padding: '0 20px',
                        borderRadius: '14px',
                        border: 'none',
                        background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                        color: '#ffffff',
                        fontSize: '14px',
                        fontWeight: 900,
                        cursor: 'pointer',
                        boxShadow: '0 10px 20px rgba(220,38,38,0.24)',
                      }}
                    >
                      Accept Request
                    </button>
                  ) : null}
                  {activeNotification.status === 'Accepted' && activeNotification.assignedAmbulanceId === currentAmbulanceId ? (
                    <button
                      onClick={() => handleReached(activeNotification.id)}
                      style={{
                        minHeight: '48px',
                        padding: '0 20px',
                        borderRadius: '14px',
                        border: 'none',
                        background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                        color: '#ffffff',
                        fontSize: '14px',
                        fontWeight: 900,
                        cursor: 'pointer',
                        boxShadow: '0 10px 20px rgba(22,163,74,0.24)',
                      }}
                    >
                      Mark Reached
                    </button>
                  ) : null}
                  {activeNotification.status === 'Reached' ? (
                    <div
                      style={{
                        borderRadius: '14px',
                        background: '#ecfdf5',
                        padding: '14px 16px',
                        fontSize: '14px',
                        fontWeight: 900,
                        color: '#047857',
                      }}
                    >
                      Ambulance has reached the location. Await admin closure.
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div
        style={{
          borderRadius: '20px',
          border: '1px solid rgba(18, 86, 190, 0.18)',
          boxShadow: '0 14px 28px rgba(15, 76, 165, 0.10)',
          padding: '24px',
          marginBottom: '24px',
          background: 'linear-gradient(180deg, rgba(238,246,255,0.82) 0%, rgba(224,238,255,0.72) 100%)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '16px' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '30px', fontWeight: 900, color: '#0b3f91' }}>SOS Alerts</h3>
            <p style={{ margin: '8px 0 0', fontSize: '18px', color: '#1456b8', fontWeight: 800 }}>
              Status: <span style={{ fontWeight: 900, color: '#0b3f91' }}>{currentAmbulance?.status || 'Available'}</span>
            </p>
          </div>
          <div style={{ background: '#fee2e2', color: '#991b1b', padding: '8px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: 900 }}>
            {newAlertsCount} new
          </div>
        </div>

        {visibleAlerts.length ? (
          <div style={{ display: 'grid', gap: '16px' }}>
            {visibleAlerts.map((alert) => (
              <div
                key={alert.id}
                style={{
                  border: '1px solid rgba(18, 86, 190, 0.18)',
                  borderRadius: '18px',
                  padding: '18px',
                  background: 'rgba(241,247,255,0.72)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                  <div>
                    <div style={{ fontWeight: 900, color: '#0b3f91', fontSize: '24px' }}>{alert.patientName}</div>
                    <div style={{ fontSize: '17px', color: '#1456b8', fontWeight: 800, marginTop: '6px' }}>{alert.pickupLocation}</div>
                    <div style={{ fontSize: '17px', color: '#1456b8', fontWeight: 800, marginTop: '4px' }}>
                      Destination: {alert.hospitalName || 'MESYS Hospital'} - {alert.hospitalLocation || alert.pickupLocation}
                    </div>
                    <div style={{ fontSize: '17px', color: '#1456b8', fontWeight: 800, marginTop: '4px' }}>{alert.condition}</div>
                    <div style={{ fontSize: '13px', color: '#1d4fa3', fontWeight: 800, marginTop: '6px' }}>{new Date(alert.createdAt).toLocaleString('en-IN')}</div>
                  </div>
                  <div style={{
                    padding: '8px 12px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 900,
                    background: alert.emergencyStatus === 'critical' ? '#fee2e2' : '#fef3c7',
                    color: alert.emergencyStatus === 'critical' ? '#991b1b' : '#92400e',
                  }}>
                    {alert.emergencyStatus}
                  </div>
                </div>

                <div style={{ marginTop: '16px', overflow: 'hidden', borderRadius: '16px', border: '1px solid rgba(18, 86, 190, 0.18)', background: 'rgba(230,240,255,0.88)' }}>
                  <iframe
                    title={`Embedded map for ${alert.patientName}`}
                    src={buildSosMapEmbedUrl(alert.hospitalLocation || alert.pickupLocation)}
                    style={{ height: '176px', width: '100%', border: 0, display: 'block' }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginTop: '16px' }}>
                  <div style={{ fontSize: '16px', color: '#0b3f91', fontWeight: 900 }}>
                    {alert.status === 'Accepted' || alert.status === 'Reached'
                      ? `Assigned to ${alert.assignedAmbulanceDriver || alert.assignedAmbulanceId}`
                      : `Status: ${alert.status}`}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <a
                      href={buildSosMapDirectionsUrl(alert.hospitalLocation || alert.pickupLocation)}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: '44px',
                        padding: '0 16px',
                        borderRadius: '12px',
                        border: '1px solid rgba(18, 86, 190, 0.18)',
                        background: 'rgba(255,255,255,0.9)',
                        color: '#0b3f91',
                        fontWeight: 900,
                        textDecoration: 'none',
                      }}
                    >
                      Reach Hospital
                    </a>
                    {alert.status === 'Pending' ? (
                      <button
                        onClick={() => handleAccept(alert.id)}
                        style={{
                          minHeight: '44px',
                          padding: '0 16px',
                          borderRadius: '12px',
                          border: 'none',
                          background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                          color: '#ffffff',
                          fontWeight: 900,
                          cursor: 'pointer',
                        }}
                      >
                        Accept Request
                      </button>
                    ) : null}
                    {alert.status === 'Accepted' && alert.assignedAmbulanceId === currentAmbulanceId ? (
                      <button
                        onClick={() => handleReached(alert.id)}
                        style={{
                          minHeight: '44px',
                          padding: '0 16px',
                          borderRadius: '12px',
                          border: 'none',
                          background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                          color: '#ffffff',
                          fontWeight: 900,
                          cursor: 'pointer',
                        }}
                      >
                        Mark Reached
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: '16px', color: '#0b3f91', fontWeight: 900 }}>No SOS requests assigned right now.</div>
        )}
      </div>
    </>
  );
};

export default AmbulanceSosAlertsPanel;
