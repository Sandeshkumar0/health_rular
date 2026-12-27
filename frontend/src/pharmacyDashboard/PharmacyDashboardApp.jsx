import { useEffect, useMemo, useRef, useState } from 'react';
import { usePatientData } from '../shared/usePatientData';
import {
  createDummyPrescriptionRequest,
  evaluatePharmacyStock,
  getPharmacyName,
  respondToPrescriptionRequest,
  updatePharmacyStock,
} from '../shared/pharmacyService';
import PharmacyTopNavbar from './PharmacyTopNavbar';
import '../patientDashboard/patientDashboard.css';
import '../doctorDashboard/doctorDashboard.css';

const DEFAULT_DEMO_MEDS = ['Paracetamol 500mg', 'Pantoprazole 40mg', 'Aspirin 75mg'];

export default function PharmacyDashboardApp({ onLogout }) {
  // Pharmacy dashboard consumes the shared health store so request/stock transitions
  // are immediately visible to Patient/Admin surfaces without bespoke sync APIs.
  const { data } = usePatientData();
  const pharmacies = data.pharmacies;
  const requests = data.prescriptionRequests;
  const [activeView, setActiveView] = useState('requests');
  const [toast, setToast] = useState('');
  const [newMedicine, setNewMedicine] = useState('');
  const [newQuantity, setNewQuantity] = useState('10');
  const lastPatientNotificationRef = useRef('');
  const activePharmacyId = data.activePharmacyId || pharmacies[0]?.id || '';

  const activePharmacy = useMemo(
    () => pharmacies.find((p) => p.id === activePharmacyId),
    [activePharmacyId, pharmacies],
  );
  const pharmacyName = activePharmacy ? activePharmacy.name : 'Pharmacy';

  // Inbox represents actionable work queue for this pharmacy account only.
  const inbox = useMemo(
    () =>
      requests.filter(
        (item) => item.status === 'pending' && item.currentPharmacyId === activePharmacyId,
      ),
    [activePharmacyId, requests],
  );

  const handled = useMemo(
    () =>
      requests
        .filter((item) =>
          (item.history || []).some((entry) => entry.pharmacyId === activePharmacyId),
        )
        .slice(0, 10),
    [activePharmacyId, requests],
  );

  // Patient-side intent events ("selected" / "coming-to-pickup") are projected into
  // pharmacy notifications so counter staff can proactively prepare fulfillment.
  const patientNotifications = useMemo(() => {
    return requests
      .map((item) => {
        const latestPatientEvent = (item.history || [])
          .filter(
            (entry) =>
              entry?.targetPharmacyId === activePharmacyId &&
              (entry.action === 'patient-selected-pharmacy' ||
                entry.action === 'patient-coming-to-pickup'),
          )
          .sort(
            (a, b) =>
              new Date(b.at || 0).getTime() - new Date(a.at || 0).getTime(),
          )[0];

        if (!latestPatientEvent) return null;
        return {
          id: `${item.id}-${latestPatientEvent.action}-${latestPatientEvent.at}`,
          patientName: item.patientName,
          prescriptionId: item.prescriptionId,
          medicines: Array.isArray(item.requestedMedicines)
            ? item.requestedMedicines.filter(Boolean)
            : [],
          action: latestPatientEvent.action,
          at: latestPatientEvent.at,
          note: latestPatientEvent.note || '',
        };
      })
      .filter(Boolean)
      .sort((a, b) => new Date(b.at || 0).getTime() - new Date(a.at || 0).getTime())
      .slice(0, 10);
  }, [activePharmacyId, requests]);

  // Inventory rows are normalized for tabular rendering and quick +/- stock mutations.
  const inventoryRows = useMemo(() => {
    const inventory = activePharmacy?.inventory || {};
    const pricing = activePharmacy?.pricing || {};
    return Object.entries(inventory)
      .map(([medicine, quantity]) => ({
        medicine,
        quantity: Number(quantity || 0),
        price: Number(pricing[medicine] || 0),
      }))
      .sort((a, b) => a.medicine.localeCompare(b.medicine));
  }, [activePharmacy]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 2500);
  };

  const handleDecision = (requestId, decision) => {
    // Core business decision:
    // service applies stock validation + rerouting logic (accept/reject/escalate).
    const result = respondToPrescriptionRequest({ requestId, pharmacyId: activePharmacyId, decision });
    showToast(result.message);
  };

  const addStock = (medicineName, delta) => {
    if (!activePharmacyId) return;
    updatePharmacyStock({ pharmacyId: activePharmacyId, medicineName, delta });
  };

  const handleAddCustomMedicine = () => {
    const medicine = newMedicine.trim();
    const quantity = Number(newQuantity || 0);
    if (!medicine || !Number.isFinite(quantity) || quantity < 0) {
      showToast('Enter medicine name and valid quantity.');
      return;
    }
    updatePharmacyStock({ pharmacyId: activePharmacyId, medicineName: medicine, absolute: quantity });
    setNewMedicine('');
    setNewQuantity('10');
    showToast(`Added/updated stock for ${medicine}.`);
  };

  const handleGenerateDummy = () => {
    // Demo accelerator to exercise Doctor -> Pharmacy -> Patient flow in isolation.
    const request = createDummyPrescriptionRequest({
      patientLocation: data.patientLocation || data.patient?.city || '',
      medicines: DEFAULT_DEMO_MEDS,
    });
    showToast(`Dummy request created: ${request.prescriptionId}`);
    setActiveView('requests');
  };

  useEffect(() => {
    if (!patientNotifications.length) return;
    const latest = patientNotifications[0];
    // Suppress initial replay toast on mount; only notify on newly observed events.
    const previousId = lastPatientNotificationRef.current;
    lastPatientNotificationRef.current = latest.id;
    if (previousId && previousId !== latest.id) {
      const msg =
        latest.action === 'patient-coming-to-pickup'
          ? `${latest.patientName} is coming to take medicines.`
          : `${latest.patientName} selected your pharmacy.`;
      const timer = setTimeout(() => showToast(msg), 0);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [patientNotifications]);

  return (
    <div className="pharmacy-route-shell">
      <PharmacyTopNavbar
        pharmacyName={pharmacyName}
        activeView={activeView}
        onViewChange={setActiveView}
        onLogout={onLogout}
      />

      <main className="pharmacy-route-main">
        <div className="pharmacy-route-page">
          <div className="doctor-route-header">
            <h2>Pharmacy Dashboard</h2>
            <p>Manage requests, stock, and availability for nearby patients.</p>
          </div>

          {activeView === 'requests' ? (
            <>
              {/* Requests view: operational cockpit for triage + patient notifications. */}
              <section className="card pharmacy-overview-card mb-16">
                <div className="sec-hdr pharmacy-overview-head">
                  <div>
                    <div className="sec-title">Active Pharmacy</div>
                    <div className="sec-sub">Logged-in pharmacy account dashboard</div>
                  </div>
                  <div className="pharmacy-overview-actions">
                    <button className="btn btn-primary btn-sm pharmacy-generate-btn" onClick={handleGenerateDummy}>
                      Generate Dummy Request
                    </button>
                  </div>
                </div>

                <div className="pharmacy-overview-grid">
                  <div className="pharmacy-overview-pane">
                    <div className="pharmacy-overview-title">{activePharmacy?.name || '-'}</div>
                    <div className="record-row">
                      <span className="record-key">Location:</span>
                      <span className="record-val">{activePharmacy?.location || '-'}</span>
                    </div>
                    <div className="record-row">
                      <span className="record-key">Distance:</span>
                      <span className="record-val">
                        {typeof activePharmacy?.distanceKm === 'number'
                          ? `${activePharmacy.distanceKm.toFixed(1)} km from patient zone`
                          : '-'}
                      </span>
                    </div>
                  </div>

                  <div className="pharmacy-overview-pane">
                    <div className="record-row">
                      <span className="record-key">Inbox:</span>
                      <span className="record-val">{inbox.length} requests</span>
                    </div>
                    <div className="record-row">
                      <span className="record-key">Handled:</span>
                      <span className="record-val">{handled.length} actions</span>
                    </div>
                    <div className="record-row">
                      <span className="record-key">Total Stock Items:</span>
                      <span className="record-val">{inventoryRows.filter((item) => item.quantity > 0).length}</span>
                    </div>
                  </div>
                </div>
              </section>

              <section className="card pharmacy-section-card mb-16 pharmacy-alerts-card">
                <div className="sec-hdr">
                  <div>
                    <div className="sec-title">Patient Notifications</div>
                    <div className="sec-sub">Alerts when patients select or plan to visit this pharmacy.</div>
                  </div>
                  <span className="badge badge-blue">{patientNotifications.length} recent</span>
                </div>
                {patientNotifications.length ? (
                  <div className="pharmacy-alerts-list">
                    {patientNotifications.map((alert) => (
                      <article key={alert.id} className="record-card pharmacy-alert-item">
                        <div className="record-card-top">
                          <div>
                            <div className="record-title">{alert.patientName}</div>
                            <div className="record-date">{alert.prescriptionId}</div>
                          </div>
                          <span
                            className={`badge ${
                              alert.action === 'patient-coming-to-pickup' ? 'badge-green' : 'badge-blue'
                            }`}
                          >
                            {alert.action === 'patient-coming-to-pickup'
                              ? 'Coming to collect'
                              : 'Selected pharmacy'}
                          </span>
                        </div>
                        <div className="record-row">
                          <span className="record-key">Message:</span>
                          <span className="record-val">
                            {alert.note ||
                              (alert.action === 'patient-coming-to-pickup'
                                ? `${alert.patientName} is coming to collect medicines.`
                                : `${alert.patientName} selected this pharmacy.`)}
                          </span>
                        </div>
                        {alert.medicines?.length ? (
                          <div className="record-row">
                            <span className="record-key">Prescription:</span>
                            <span className="record-val">{alert.medicines.join(', ')}</span>
                          </div>
                        ) : null}
                        <div className="record-row">
                          <span className="record-key">Time:</span>
                          <span className="record-val">
                            {alert.at ? new Date(alert.at).toLocaleString('en-IN') : '-'}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state pharmacy-empty-card">
                    <div className="empty-text">No patient notifications yet.</div>
                  </div>
                )}
              </section>

              <section className="card pharmacy-section-card">
                <div className="card-title">Incoming Requests ({inbox.length})</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {inbox.length ? (
                    inbox.map((item) => {
                      const stock = evaluatePharmacyStock(item, activePharmacy);
                      return (
                        <article key={item.id} className="record-card pharmacy-request-card">
                          <div className="record-card-top">
                            <div>
                              <div className="record-title">{item.patientName}</div>
                              <div className="record-date">
                                {item.prescriptionId} - {item.patientLocation}
                              </div>
                            </div>
                            <span className={`badge ${stock.allAvailable ? 'badge-green' : 'badge-amber'}`}>
                              {stock.allAvailable ? 'Stock ready' : `${stock.availableCount}/${stock.totalCount} available`}
                            </span>
                          </div>

                          <div className="pharmacy-request-items">
                            {stock.items.map((medicine) => (
                              <div key={`${item.id}-${medicine.name}`} className="record-row">
                                <span className="record-key">{medicine.name}</span>
                                <span className={`badge ${medicine.hasStock ? 'badge-green' : 'badge-red'}`}>
                                  {medicine.hasStock ? `In stock (${medicine.availableQty})` : 'Out of stock'}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="record-actions pharmacy-request-actions">
                            <button className="btn btn-primary btn-sm" onClick={() => handleDecision(item.id, 'accept')}>
                              Accept
                            </button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDecision(item.id, 'reject')}>
                              Reject
                            </button>
                          </div>
                        </article>
                      );
                    })
                  ) : (
                    <div className="empty-state pharmacy-empty-card">
                      <div className="empty-text">No incoming requests for this pharmacy yet.</div>
                    </div>
                  )}
                </div>
              </section>
            </>
          ) : null}

          {activeView === 'inventory' ? (
            // Inventory view: maintain stock truth used by patient comparison and auto-routing.
            <section className="card pharmacy-section-card">
              <div className="sec-hdr">
                <div>
                  <div className="sec-title">Medicine Inventory</div>
                  <div className="sec-sub">Keep stock updated so patients can compare price + stock</div>
                </div>
              </div>

              <div className="pharmacy-add-row mb-16">
                <div className="form-group">
                  <label className="form-label">Medicine Name</label>
                  <input
                    className="form-input"
                    value={newMedicine}
                    onChange={(event) => setNewMedicine(event.target.value)}
                    placeholder="e.g. Amoxicillin 500mg"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Initial Quantity</label>
                  <input
                    className="form-input"
                    type="number"
                    min="0"
                    value={newQuantity}
                    onChange={(event) => setNewQuantity(event.target.value)}
                  />
                </div>
                <div className="form-group pharmacy-add-action">
                  <button className="btn btn-primary btn-sm" onClick={handleAddCustomMedicine}>
                    Save Medicine
                  </button>
                </div>
              </div>

              <div className="pharmacy-stock-grid">
                {inventoryRows.map((item) => (
                  <div key={`${activePharmacyId}-${item.medicine}`} className="pharmacy-stock-card">
                    <div className="pharmacy-stock-card__title">{item.medicine}</div>
                    <div className="pharmacy-stock-card__price">Price: Rs {item.price}</div>
                    <div className={`pharmacy-stock-card__qty ${item.quantity > 0 ? 'ok' : 'low'}`}>
                      {item.quantity}
                    </div>
                    <div className="pharmacy-stock-card__actions">
                      <button className="btn btn-outline btn-xs" onClick={() => addStock(item.medicine, -1)}>
                        -1
                      </button>
                      <button className="btn btn-outline btn-xs" onClick={() => addStock(item.medicine, 1)}>
                        +1
                      </button>
                      <button className="btn btn-ghost btn-xs" onClick={() => addStock(item.medicine, 5)}>
                        +5
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {activeView === 'history' ? (
            // History view: lightweight audit trail for resolved or rerouted requests.
            <section className="card pharmacy-section-card">
              <div className="card-title">Recent Activity</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {handled.length ? (
                  handled.map((item) => {
                    const lastAction = [...(item.history || [])]
                      .reverse()
                      .find((entry) => entry.pharmacyId === activePharmacyId);
                    return (
                      <div key={`hist-${item.id}`} className="record-card">
                        <div className="record-card-top">
                          <div>
                            <div className="record-title">{item.patientName}</div>
                            <div className="record-date">{item.prescriptionId}</div>
                          </div>
                          <span className={`badge badge-${item.status === 'accepted' ? 'green' : item.status === 'rejected' ? 'red' : 'amber'}`}>
                            {item.status}
                          </span>
                        </div>
                        <div className="record-row">
                          <span className="record-key">Last Action:</span>
                          <span className="record-val">
                            {lastAction?.action || '-'}{' '}
                            {lastAction?.at ? `(${new Date(lastAction.at).toLocaleString('en-IN')})` : ''}
                          </span>
                        </div>
                        <div className="record-row">
                          <span className="record-key">Current Pharmacy:</span>
                          <span className="record-val">
                            {item.currentPharmacyId
                              ? getPharmacyName(item.currentPharmacyId, pharmacies)
                              : 'No further pharmacy'}
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="empty-state pharmacy-empty-card">
                    <div className="empty-text">No history yet. Generate a dummy request to test full flow.</div>
                  </div>
                )}
              </div>
            </section>
          ) : null}
        </div>
      </main>

      {toast ? <div className="doctor-toast">{toast}</div> : null}
    </div>
  );
}
