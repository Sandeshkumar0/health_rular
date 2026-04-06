import { useState } from 'react';

const INITIAL_MEDICINE = { name: '', dose: '' };

const INITIAL_FORM = {
  diagnosis: '',
  notes: '',
  lifestyle: '',
  followUpDate: '',
  followUpTime: '',
  followUpMode: 'In-clinic',
  tests: {
    ECG: true,
    'Troponin I': true,
    'Chest X-ray': true,
    CBC: false,
    'Lipid Profile': false,
    Echocardiogram: false,
  },
};

export default function DoctorActionPanel({ onSaveConsultation, onGeneratePrescription, onAttachFile, recordingState, onCompleteCase, onDraft }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [medicines, setMedicines] = useState([
    { name: 'Nitroglycerin 0.5mg', dose: 'SOS sublingual' },
  ]);

  const setField = (field, value) => setForm((previous) => ({ ...previous, [field]: value }));

  const updateMedicine = (index, key, value) => {
    setMedicines((previous) => previous.map((item, idx) => (idx === index ? { ...item, [key]: value } : item)));
  };

  const addMedicine = () => setMedicines((previous) => [...previous, { ...INITIAL_MEDICINE }]);

  const removeMedicine = (index) => {
    setMedicines((previous) => previous.filter((_, idx) => idx !== index));
  };

  const submitPayload = () => {
    const selectedTests = Object.entries(form.tests)
      .filter(([, checked]) => checked)
      .map(([name]) => name)
      .join(', ');

    return {
      diagnosis: form.diagnosis,
      medicines: medicines
        .filter((item) => item.name.trim())
        .map((item) => `${item.name} (${item.dose || 'dose pending'})`)
        .join(', '),
      suggestedTests: selectedTests,
      notes: form.notes,
      lifestyle: form.lifestyle,
      followUpDate: form.followUpDate,
      followUpTime: form.followUpTime,
      followUpMode: form.followUpMode,
    };
  };

  const handleSaveAndSend = () => {
    onSaveConsultation(submitPayload());
  };

  return (
    <section>
      <div className="action-grid">
        <div>
          <div className="form-label">Diagnosis</div>
          <textarea className="form-input" rows={2} value={form.diagnosis} onChange={(event) => setField('diagnosis', event.target.value)} placeholder="Enter diagnosis" />
        </div>

        <div>
          <div className="form-label">Notes & Instructions</div>
          <textarea className="form-input" rows={2} value={form.notes} onChange={(event) => setField('notes', event.target.value)} placeholder="Follow-up instructions" />
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <div className="form-label">Prescribed Medicines</div>
        {medicines.map((medicine, index) => (
          <div key={`medicine-${index}`} className="medicine-row">
            <input className="form-input" placeholder="Medicine name" style={{ flex: 2 }} value={medicine.name} onChange={(event) => updateMedicine(index, 'name', event.target.value)} />
            <input className="form-input" placeholder="Dose & frequency" style={{ flex: 1 }} value={medicine.dose} onChange={(event) => updateMedicine(index, 'dose', event.target.value)} />
            {index === 0 ? (
              <button className="add-btn" onClick={addMedicine}>+ Add</button>
            ) : (
              <button className="add-btn" onClick={() => removeMedicine(index)}>Remove</button>
            )}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 12 }}>
        <div className="form-label">Recommended Lab Tests</div>
        <div className="doctor-test-grid">
          {Object.entries(form.tests).map(([name, checked]) => (
            <label key={name} className="doctor-test-item">
              <input
                type="checkbox"
                checked={checked}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    tests: {
                      ...previous.tests,
                      [name]: event.target.checked,
                    },
                  }))
                }
              />
              <span>{name}</span>
            </label>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <div className="form-label">Follow-up Appointment</div>
        <div className="doctor-followup-row">
          <input type="date" className="form-input" value={form.followUpDate} onChange={(event) => setField('followUpDate', event.target.value)} />
          <input type="time" className="form-input" value={form.followUpTime} onChange={(event) => setField('followUpTime', event.target.value)} />
          <select className="form-input" value={form.followUpMode} onChange={(event) => setField('followUpMode', event.target.value)}>
            <option>In-clinic</option>
            <option>Video call</option>
            <option>Phone</option>
          </select>
        </div>
      </div>

      <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <button className={`voice-btn ${recordingState.toLowerCase().includes('recording') ? 'recording' : ''}`}>{recordingState}</button>
        <button className="btn btn-secondary" onClick={() => onGeneratePrescription(submitPayload())}>
          Auto-generate Rx PDF
        </button>
        <label className="btn btn-secondary">
          Upload Rx
          <input type="file" hidden accept=".pdf,.jpg,.jpeg,.png" onChange={(event) => onAttachFile(event.target.files?.[0])} />
        </label>
      </div>

      <div style={{ marginTop: 16, display: 'flex', gap: 8, paddingTop: 12, borderTop: '0.5px solid var(--color-border-tertiary)', flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={handleSaveAndSend}>Save & Send to Patient</button>
        <button className="btn btn-secondary" onClick={() => onDraft?.()}>Save Draft</button>
        <button className="btn btn-danger" onClick={() => onCompleteCase?.()}>Complete Consultation</button>
      </div>
    </section>
  );
}
