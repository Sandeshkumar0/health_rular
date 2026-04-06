import { useMemo, useState } from 'react';

const EMPTY_MED = { name: '', dose: '' };

const INITIAL_FORM = {
  patientId: '',
  diagnosis: '',
  notes: '',
  lifestyle: '',
  tests: {
    ECG: true,
    CBC: false,
    'Chest X-ray': true,
    'Lipid Profile': false,
    'LFT/KFT': false,
    Troponin: false,
  },
};

export default function DashboardPrescriptionPanel({ patients, onSave, onGenerate }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [medicines, setMedicines] = useState([{ name: 'Amlodipine', dose: '5mg OD after breakfast' }]);

  const selectedPatient = useMemo(
    () => patients.find((item) => String(item.patientId) === String(form.patientId)),
    [form.patientId, patients],
  );

  const updateMedicine = (index, key, value) => {
    setMedicines((prev) => prev.map((item, idx) => (idx === index ? { ...item, [key]: value } : item)));
  };

  const addMedicine = () => setMedicines((prev) => [...prev, { ...EMPTY_MED }]);
  const removeMedicine = (index) => setMedicines((prev) => prev.filter((_, idx) => idx !== index));

  const getPayload = () => {
    const selectedTests = Object.entries(form.tests)
      .filter(([, checked]) => checked)
      .map(([name]) => name)
      .join(', ');

    const meds = medicines
      .filter((item) => item.name.trim())
      .map((item) => `${item.name} (${item.dose || 'dose pending'})`)
      .join(', ');

    return {
      patientId: form.patientId,
      patientName: selectedPatient?.patientName || '',
      diagnosis: form.diagnosis,
      medicines: meds,
      suggestedTests: selectedTests,
      notes: form.notes,
      lifestyle: form.lifestyle,
      reason: selectedPatient?.reason || '',
    };
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setMedicines([{ ...EMPTY_MED }]);
  };

  const handleSave = () => {
    const payload = getPayload();
    onSave?.(payload);
  };

  const handleGenerate = () => {
    const payload = getPayload();
    onGenerate?.(payload);
  };

  return (
    <section className="card">
      <div className="card-title">Manual Prescription Entry</div>

      <div className="action-grid">
        <div>
          <div className="form-label">Select Patient</div>
          <select
            className="form-input"
            value={form.patientId}
            onChange={(event) => setForm((prev) => ({ ...prev, patientId: event.target.value }))}
          >
            <option value="">Choose patient</option>
            {patients.map((item) => (
              <option key={item.id} value={item.patientId}>
                {item.patientName} ({item.patientId})
              </option>
            ))}
          </select>
          {selectedPatient ? (
            <div className="doctor-quick-meta">
              Reason: {selectedPatient.reason} • {selectedPatient.time}
            </div>
          ) : null}
        </div>

        <div>
          <div className="form-label">Diagnosis</div>
          <textarea
            className="form-input"
            rows={2}
            value={form.diagnosis}
            onChange={(event) => setForm((prev) => ({ ...prev, diagnosis: event.target.value }))}
            placeholder="Enter diagnosis"
          />
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <div className="form-label">Prescribed Medicines</div>
        {medicines.map((medicine, index) => (
          <div key={`dashboard-med-${index}`} className="medicine-row">
            <input
              className="form-input"
              style={{ flex: 2 }}
              placeholder="Medicine name"
              value={medicine.name}
              onChange={(event) => updateMedicine(index, 'name', event.target.value)}
            />
            <input
              className="form-input"
              style={{ flex: 1 }}
              placeholder="Dose & frequency"
              value={medicine.dose}
              onChange={(event) => updateMedicine(index, 'dose', event.target.value)}
            />
            {index === 0 ? (
              <button className="add-btn" onClick={addMedicine}>
                + Add
              </button>
            ) : (
              <button className="add-btn" onClick={() => removeMedicine(index)}>
                Remove
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="action-grid" style={{ marginTop: 12 }}>
        <div>
          <div className="form-label">Recommended Tests</div>
          <div className="doctor-test-grid">
            {Object.entries(form.tests).map(([name, checked]) => (
              <label key={name} className="doctor-test-item">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      tests: { ...prev.tests, [name]: event.target.checked },
                    }))
                  }
                />
                <span>{name}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <div className="form-label">Doctor Notes</div>
          <textarea
            className="form-input"
            rows={2}
            value={form.notes}
            onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
            placeholder="Follow-up instructions and precautions"
          />
          <div className="form-label" style={{ marginTop: 8 }}>
            Lifestyle Advice
          </div>
          <input
            className="form-input"
            value={form.lifestyle}
            onChange={(event) => setForm((prev) => ({ ...prev, lifestyle: event.target.value }))}
            placeholder="Diet, sleep, activity suggestions"
          />
        </div>
      </div>

      <div className="doctor-quick-actions">
        <button className="btn btn-primary" onClick={handleSave}>
          Save Prescription
        </button>
        <button className="btn btn-secondary" onClick={handleGenerate}>
          Generate Rx PDF
        </button>
        <button className="btn btn-outline" onClick={resetForm}>
          Reset
        </button>
      </div>
    </section>
  );
}
