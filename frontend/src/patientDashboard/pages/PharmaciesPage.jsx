import { useEffect, useMemo, useState } from 'react';
import {
  createDummyPrescriptionRequest,
  getPharmacyName,
  getPharmacyOptionsForRequest,
} from '../../shared/pharmacyService';
import { usePatientData } from '../../shared/usePatientData';

export default function PharmaciesPage() {
  // Patient-facing decision console:
  // receives doctor-generated prescription requests and helps patient choose
  // a pharmacy based on stock completeness, price, and distance.
  const { data, updateData } = usePatientData();
  const {
    patient,
    records,
    patientLocation,
    prescriptionRequests = [],
    pharmacies = [],
  } = data;

  const [locationInput, setLocationInput] = useState(patientLocation || '');
  const [pharmacySearch, setPharmacySearch] = useState('');
  const [actionToast, setActionToast] = useState('');
  const [autoDummySeeded, setAutoDummySeeded] = useState(false);

  useEffect(() => {
    // Keep editable location input in sync with persisted patient location.
    setLocationInput(patientLocation || '');
  }, [patientLocation]);

  const latestRequest = useMemo(() => {
    // Only the latest request per patient drives the active compare/visit flow.
    const myRequests = prescriptionRequests
      .filter((item) => String(item.patientId) === String(patient.id))
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt || 0).getTime() -
          new Date(a.updatedAt || a.createdAt || 0).getTime(),
      );
    return myRequests[0] || null;
  }, [patient.id, prescriptionRequests]);

  const activePharmacyName = latestRequest
    ? getPharmacyName(latestRequest.acceptedPharmacyId || latestRequest.currentPharmacyId, pharmacies)
    : '';
  const selectedForPurchaseId = latestRequest?.acceptedPharmacyId || latestRequest?.preferredPharmacyId || '';

  const pharmacyOptions = useMemo(() => {
    if (!latestRequest) return [];
    return getPharmacyOptionsForRequest({
      request: latestRequest,
      pharmacies,
      patientLocation: patientLocation || patient.city,
      medicineSearch: pharmacySearch,
    });
  }, [latestRequest, pharmacies, patientLocation, patient.city, pharmacySearch]);

  const selectedForPurchaseOption = useMemo(
    () =>
      pharmacyOptions.find((option) => option.id === selectedForPurchaseId) ||
      pharmacyOptions[0] ||
      null,
    [pharmacyOptions, selectedForPurchaseId],
  );

  const latestPrescriptionMedicines = useMemo(() => {
    if (!latestRequest) return [];
    if (Array.isArray(latestRequest.requestedMedicines)) {
      return latestRequest.requestedMedicines.filter(Boolean);
    }
    if (typeof latestRequest.medicines === 'string') {
      return latestRequest.medicines
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    }
    return [];
  }, [latestRequest]);

  const showActionToast = (message) => {
    setActionToast(message);
    setTimeout(() => setActionToast(''), 2400);
  };

  const savePatientLocation = () => {
    const value = locationInput.trim();
    if (!value) return;
    updateData((current) => ({
      ...current,
      patientLocation: value,
    }));
    showActionToast('Location updated for pharmacy matching.');
  };

  const generateDummyRequest = () => {
    // Demo fallback ensures pharmacy workflow can be exercised without waiting
    // for an upstream doctor action in development mode.
    const sourceRecord = records[0];
    const medicines = sourceRecord?.medicines
      ? sourceRecord.medicines.split(',').map((item) => item.trim()).filter(Boolean)
      : ['Paracetamol 500mg', 'Pantoprazole 40mg', 'Aspirin 75mg'];
    createDummyPrescriptionRequest({
      patientId: patient.id,
      patientName: patient.name,
      patientLocation: patientLocation || patient.city,
      medicines,
      prescriptionFile: `doctor-prescription-${Date.now()}.pdf`,
    });
    showActionToast('Demo prescription sent to nearby pharmacies.');
  };

  useEffect(() => {
    // Auto-seed once when no request exists to keep first-time UX non-empty.
    // Guard flag prevents duplicate creation on re-render.
    if (latestRequest || autoDummySeeded) return;
    const sourceRecord = records[0];
    const medicines = sourceRecord?.medicines
      ? sourceRecord.medicines.split(',').map((item) => item.trim()).filter(Boolean)
      : ['Paracetamol 500mg', 'Pantoprazole 40mg', 'Aspirin 75mg'];
    createDummyPrescriptionRequest({
      patientId: patient.id,
      patientName: patient.name,
      patientLocation: patientLocation || patient.city,
      medicines,
      prescriptionFile: `doctor-prescription-${Date.now()}.pdf`,
    });
    setAutoDummySeeded(true);
    showActionToast('Loaded a dummy prescription for demo.');
  }, [
    autoDummySeeded,
    latestRequest,
    patient.id,
    patient.name,
    patient.city,
    patientLocation,
    records,
  ]);

  const emitPharmacyIntentNotification = (pharmacyId, intent) => {
    // Patient intent is persisted as history events so Pharmacy dashboard can
    // react in near real-time ("selected" vs "coming to pickup").
    if (!latestRequest || !pharmacyId) return;
    const now = new Date().toISOString();
    const action =
      intent === 'visit' ? 'patient-coming-to-pickup' : 'patient-selected-pharmacy';
    const actorName = latestRequest.patientName || patient.name || 'Patient';
    const note =
      intent === 'visit'
        ? `${actorName} is coming to collect medicines.`
        : `${actorName} selected this pharmacy for medicine purchase.`;

    updateData((current) => ({
      ...current,
      prescriptionRequests: (current.prescriptionRequests || []).map((request) =>
        request.id === latestRequest.id
          ? {
              ...request,
              preferredPharmacyId: pharmacyId,
              patientVisitStatus: intent === 'visit' ? 'coming' : 'selected',
              updatedAt: now,
              history: [
                ...(request.history || []),
                {
                  // targetPharmacyId routes this event to a specific pharmacy inbox.
                  pharmacyId: null,
                  targetPharmacyId: pharmacyId,
                  action,
                  note,
                  at: now,
                },
              ],
            }
          : request,
      ),
    }));
  };

  const selectPharmacyForPurchase = (pharmacyId) => {
    if (!latestRequest || !pharmacyId) return;
    const selectedName = getPharmacyName(pharmacyId, pharmacies);
    emitPharmacyIntentNotification(pharmacyId, 'select');
    showActionToast(`Selected ${selectedName}. Pharmacy notified.`);
  };

  const visitPharmacy = (option) => {
    if (!option) return;
    // Safety guard: do not allow "visit" CTA if full stock is unavailable,
    // otherwise patient may need split fulfillment.
    if (!option.stock.allAvailable) {
      showActionToast(`${option.name} does not have full stock right now.`);
      return;
    }
    emitPharmacyIntentNotification(option.id, 'visit');
    showActionToast(`${option.name} notified: you are coming to take medicines.`);
  };

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-hero-content">
          <h1>Pharmacies</h1>
          <p>Compare nearby pharmacy stock and price, then decide where to visit.</p>
        </div>
      </div>

      {actionToast ? <div className="alert-strip alert-info mb-16">{actionToast}</div> : null}

      <div className="grid-2 mb-16">
        <div className="card">
          <div className="card-title">Your Location</div>
          <div className="form-group">
            <label className="form-label">City / Area</label>
            <input
              className="form-input"
              value={locationInput}
              onChange={(event) => setLocationInput(event.target.value)}
              placeholder="Enter city or area"
            />
          </div>
          <div className="record-actions mt-12">
            <button className="btn btn-primary btn-sm" onClick={savePatientLocation}>
              Save Location
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Prescription Status</div>
          {latestRequest ? (
            <>
              <div className="record-row">
                <span className="record-key">Prescription ID:</span>
                <span className="record-val">{latestRequest.prescriptionId}</span>
              </div>
              <div className="record-row">
                <span className="record-key">Status:</span>
                <span
                  className={`badge badge-${
                    latestRequest.status === 'accepted'
                      ? 'green'
                      : latestRequest.status === 'rejected'
                        ? 'red'
                        : 'amber'
                  }`}
                >
                  {latestRequest.status}
                </span>
              </div>
              <div className="record-row">
                <span className="record-key">Current Pharmacy:</span>
                <span className="record-val">{activePharmacyName || 'Not assigned'}</span>
              </div>
              {selectedForPurchaseOption ? (
                <div className="record-row mt-12">
                  <span className="record-key">Planned Visit:</span>
                  <span className="record-val">{selectedForPurchaseOption.name}</span>
                </div>
              ) : null}
              {latestPrescriptionMedicines.length ? (
                <div className="record-row mt-12">
                  <span className="record-key">Prescription:</span>
                  <span className="record-val">{latestPrescriptionMedicines.join(', ')}</span>
                </div>
              ) : null}
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-text">No prescription requests yet.</div>
              <div className="record-actions mt-12" style={{ justifyContent: 'center' }}>
                <button className="btn btn-primary btn-sm" onClick={generateDummyRequest}>
                  Generate Dummy Prescription
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {latestRequest ? (
        <section className="card patient-pharmacy-compare mb-16">
          <div className="sec-hdr patient-pharmacy-compare__head">
            <div>
              <div className="sec-title">Compare Nearby Pharmacies</div>
              <div className="sec-sub">Check stock first, then compare estimated total price.</div>
            </div>
          </div>

          <div className="form-group patient-pharmacy-compare__search">
            <label className="form-label">Search Medicine Availability</label>
            <input
              className="form-input"
              value={pharmacySearch}
              onChange={(event) => setPharmacySearch(event.target.value)}
              placeholder="Type medicine name"
            />
          </div>

          {pharmacyOptions.length ? (
            <div className="patient-pharmacy-grid">
              {pharmacyOptions.map((option) => (
                <article key={option.id} className="patient-pharmacy-option-card">
                  <div className="patient-pharmacy-option-head">
                    <div>
                      <div className="record-title">{option.name}</div>
                      <div className="record-date">
                        {option.location}
                        {typeof option.distanceKm === 'number' ? ` - ${option.distanceKm.toFixed(1)} km` : ''}
                      </div>
                    </div>
                    <div className="patient-pharmacy-option-badges">
                      <span className={`badge ${option.stock.allAvailable ? 'badge-green' : 'badge-amber'}`}>
                        {option.stock.allAvailable
                          ? 'All stock available'
                          : `${option.stock.availableCount}/${option.stock.totalCount} available`}
                      </span>
                      <span className="badge badge-blue">Rs {option.estimatedTotal}</span>
                    </div>
                  </div>

                  <div className="patient-pharmacy-kpi-row">
                    <div className="patient-pharmacy-kpi">
                      <span className="record-key">Estimated Total</span>
                      <strong>Rs {option.estimatedTotal}</strong>
                    </div>
                    <div className="patient-pharmacy-kpi">
                      <span className="record-key">Distance</span>
                      <strong>{typeof option.distanceKm === 'number' ? `${option.distanceKm.toFixed(1)} km` : 'N/A'}</strong>
                    </div>
                    <div className="patient-pharmacy-kpi">
                      <span className="record-key">Stock Match</span>
                      <strong>
                        {option.stock.availableCount}/{option.stock.totalCount}
                      </strong>
                    </div>
                  </div>

                  <div className="patient-pharmacy-medicine-grid">
                    {option.priceBreakdown.map((priceItem) => {
                      const medicineStock =
                        option.stock.items.find((entry) => entry.name === priceItem.medicine) || null;
                      return (
                        <div
                          key={`${option.id}-${priceItem.medicine}`}
                          className={`patient-pharmacy-med ${medicineStock?.hasStock ? 'is-available' : 'is-missing'}`}
                        >
                          <div className="patient-pharmacy-med__name">{priceItem.medicine}</div>
                          <div className="patient-pharmacy-med__meta">
                            <span>
                              {medicineStock?.hasStock
                                ? `In stock (${medicineStock.availableQty})`
                                : 'Out of stock'}
                            </span>
                            <span>Rs {priceItem.unitPrice}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="patient-pharmacy-option-actions">
                    <button
                      className={`btn btn-sm ${
                        selectedForPurchaseId === option.id ? 'btn-primary' : 'btn-outline'
                      }`}
                      onClick={() => selectPharmacyForPurchase(option.id)}
                    >
                      {selectedForPurchaseId === option.id ? 'Selected' : 'Select Pharmacy'}
                    </button>
                    <button
                      className="btn btn-sm btn-ghost"
                      onClick={() => visitPharmacy(option)}
                      disabled={!option.stock.allAvailable}
                    >
                      {option.stock.allAvailable ? 'Visit Pharmacy' : 'Stock Missing'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state patient-pharmacy-empty">
              <div className="empty-text">No pharmacy matches this medicine search.</div>
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
